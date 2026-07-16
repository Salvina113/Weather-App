// Weather API service. Uses OpenWeatherMap when a key is present, otherwise
// falls back to bundled realistic mock data. Either way the returned shapes
// are identical so components never branch.

import axios from 'axios';
import {
  OWM_API_KEY,
  OWM_BASE,
  OWM_GEO,
  OWM_AIR,
  OWM_ONECALL,
  HAS_API_KEY,
} from '../config/index.js';
import * as mock from './mockData.js';

const http = axios.create({ timeout: 12000 });

function withUnits(params, units) {
  return { ...params, units, appid: OWM_API_KEY };
}

export async function geocodeCity(query) {
  if (!HAS_API_KEY) return mock.mockGeocode(query);
  const { data } = await http.get(`${OWM_GEO}/direct`, {
    params: { q: query, limit: 5, appid: OWM_API_KEY },
  });
  return data;
}

export async function reverseGeocode(lat, lon) {
  if (!HAS_API_KEY) return mock.mockReverseGeocode(lat, lon);
  const { data } = await http.get(`${OWM_GEO}/reverse`, {
    params: { lat, lon, limit: 1, appid: OWM_API_KEY },
  });
  return data;
}

export async function getCurrentWeather(lat, lon, units = 'metric', lang = 'en') {
  if (!HAS_API_KEY) return mock.mockCurrent(lat, lon);
  const { data } = await http.get(`${OWM_BASE}/weather`, {
    params: withUnits({ lat, lon, lang }, units),
  });
  return data;
}

export async function getForecast(lat, lon, units = 'metric', lang = 'en') {
  if (!HAS_API_KEY) return mock.mockForecast(lat, lon);
  const { data } = await http.get(`${OWM_BASE}/forecast`, {
    params: withUnits({ lat, lon, lang, cnt: 40 }, units),
  });
  return data;
}

export async function getAirPollution(lat, lon) {
  if (!HAS_API_KEY) return mock.mockAirPollution(lat, lon);
  const { data } = await http.get(OWM_AIR, {
    params: { lat, lon, appid: OWM_API_KEY },
  });
  return data;
}

// One Call requires a separate endpoint (3.0) which may not be enabled for
// every free key. We try it, and gracefully fall back to the 5-day forecast
// enriched into the shape components expect.
export async function getOneCall(lat, lon, units = 'metric', lang = 'en') {
  if (!HAS_API_KEY) return mock.mockOneCall(lat, lon);
  try {
    const { data } = await http.get(OWM_ONECALL, {
      params: withUnits({ lat, lon, lang, exclude: 'minutely' }, units),
    });
    return data;
  } catch {
    // fall back to building a one-call-like payload from forecast + current
    const [cur, fc, air] = await Promise.all([
      getCurrentWeather(lat, lon, units, lang),
      getForecast(lat, lon, units, lang),
      getAirPollution(lat, lon),
    ]);
    return buildOneCallFromForecast(cur, fc, air, units);
  }
}

function buildOneCallFromForecast(cur, fc, air, units) {
  const now = Math.floor(Date.now() / 1000);
  const hourly = fc.list.slice(0, 24).map((h) => ({
    dt: h.dt,
    temp: h.main.temp,
    feels_like: h.main.feels_like,
    humidity: h.main.humidity,
    wind_speed: h.wind.speed,
    weather: h.weather,
    pop: h.pop || 0,
    pressure: h.main.pressure,
    uvi: 0,
  }));
  const dailyMap = {};
  fc.list.forEach((h) => {
    const day = new Date(h.dt * 1000).toDateString();
    if (!dailyMap[day]) dailyMap[day] = [];
    dailyMap[day].push(h);
  });
  const daily = Object.values(dailyMap).slice(0, 7).map((hours) => {
    const temps = hours.map((h) => h.main.temp);
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const cond = hours[Math.floor(hours.length / 2)].weather[0];
    const pop = Math.max(...hours.map((h) => h.pop || 0));
    return {
      dt: hours[0].dt,
      sunrise: cur.sys.sunrise,
      sunset: cur.sys.sunset,
      moon_phase: 0.5,
      temp: { day: max, min, max, night: min, eve: (max + min) / 2, morn: min },
      feels_like: { day: max, night: min, eve: (max + min) / 2, morn: min },
      pressure: hours[0].main.pressure,
      humidity: hours[0].main.humidity,
      wind_speed: hours[0].wind.speed,
      wind_deg: hours[0].wind.deg,
      weather: [cond],
      clouds: hours[0].clouds.all,
      pop,
      uvi: 0,
    };
  });
  return {
    lat: cur.coord.lat,
    lon: cur.coord.lon,
    timezone: cur.timezone,
    timezone_offset: cur.timezone,
    current: {
      ...cur.main,
      dt: cur.dt,
      sunrise: cur.sys.sunrise,
      sunset: cur.sys.sunset,
      temp: cur.main.temp,
      feels_like: cur.main.feels_like,
      uvi: 0,
      clouds: cur.clouds.all,
      visibility: cur.visibility,
      wind_speed: cur.wind.speed,
      wind_deg: cur.wind.deg,
      weather: cur.weather,
    },
    hourly,
    daily,
    alerts: [],
  };
}

// Fetch everything for a location in one call
export async function fetchAllWeather(lat, lon, units, lang) {
  const [current, oneCall, air] = await Promise.all([
    getCurrentWeather(lat, lon, units, lang),
    getOneCall(lat, lon, units, lang),
    getAirPollution(lat, lon),
  ]);
  return { current, oneCall, air };
}
