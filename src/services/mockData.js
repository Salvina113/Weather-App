// Generate realistic mock weather data so the app runs even without an API key.
// Each call returns a full shape matching what the real OpenWeatherMap service
// would produce, so downstream components don't need to branch.

import { categoryFromId } from '../utils/weather.js';

const CITIES = {
  'London, GB': { lat: 51.51, lon: -0.13, country: 'GB', name: 'London' },
  'New York, US': { lat: 40.71, lon: -74.01, country: 'US', name: 'New York' },
  'Tokyo, JP': { lat: 35.68, lon: 139.69, country: 'JP', name: 'Tokyo' },
  'Paris, FR': { lat: 48.85, lon: 2.35, country: 'FR', name: 'Paris' },
  'Sydney, AU': { lat: -33.87, lon: 151.21, country: 'AU', name: 'Sydney' },
  'Dubai, AE': { lat: 25.2, lon: 55.27, country: 'AE', name: 'Dubai' },
  'Mumbai, IN': { lat: 19.08, lon: 72.88, country: 'IN', name: 'Mumbai' },
  'Reykjavik, IS': { lat: 64.13, lon: -21.82, country: 'IS', name: 'Reykjavik' },
};

function seedFrom(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pick(arr, seed) {
  return arr[seed % arr.length];
}

const CONDITIONS = [
  { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' },
  { id: 801, main: 'Clouds', description: 'few clouds', icon: '02d' },
  { id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' },
  { id: 803, main: 'Clouds', description: 'broken clouds', icon: '04d' },
  { id: 500, main: 'Rain', description: 'light rain', icon: '10d' },
  { id: 501, main: 'Rain', description: 'moderate rain', icon: '10d' },
  { id: 600, main: 'Snow', description: 'light snow', icon: '13d' },
  { id: 200, main: 'Thunderstorm', description: 'thunderstorm', icon: '11d' },
  { id: 701, main: 'Mist', description: 'mist', icon: '50d' },
];

export function mockGeocode(query) {
  const q = query.trim().toLowerCase();
  const matches = Object.entries(CITIES).filter(([k]) => k.toLowerCase().includes(q));
  const list = matches.length
    ? matches.map(([k, v]) => ({ name: v.name, lat: v.lat, lon: v.lon, country: v.country, state: '', local_names: {} }))
    : [
        {
          name: query.trim() || 'Unknown',
          lat: 40 + (seedFrom(query) % 40) - 20,
          lon: (seedFrom(query) % 360) - 180,
          country: 'UN',
          state: '',
          local_names: {},
        },
      ];
  return list.slice(0, 5);
}

export function mockReverseGeocode(lat, lon) {
  let closest = null;
  let bestDist = Infinity;
  for (const v of Object.values(CITIES)) {
    const d = Math.abs(v.lat - lat) + Math.abs(v.lon - lon);
    if (d < bestDist) {
      bestDist = d;
      closest = v;
    }
  }
  if (closest && bestDist < 5) {
    return [{ name: closest.name, lat, lon, country: closest.country, state: '', local_names: {} }];
  }
  return [{ name: 'My Location', lat, lon, country: 'UN', state: '', local_names: {} }];
}

export function mockCurrent(lat, lon) {
  const seed = seedFrom(`${lat.toFixed(2)}${lon.toFixed(2)}${new Date().toDateString()}`);
  const cond = pick(CONDITIONS, seed);
  const baseTemp = 5 + (seed % 30);
  const now = Math.floor(Date.now() / 1000);
  const sunrise = now - (6 * 3600) + (seed % 3600);
  const sunset = now + (6 * 3600) - (seed % 3600);
  return {
    coord: { lon, lat },
    weather: [{ ...cond, id: cond.id, main: cond.main, description: cond.description, icon: cond.icon }],
    base: 'stations',
    main: {
      temp: baseTemp,
      feels_like: baseTemp + (seed % 5) - 2,
      temp_min: baseTemp - 2,
      temp_max: baseTemp + 2,
      pressure: 1000 + (seed % 30),
      humidity: 30 + (seed % 60),
      sea_level: 1013,
      grnd_level: 1009,
    },
    visibility: 8000 + (seed % 2000),
    wind: { speed: 1 + (seed % 8), deg: seed % 360, gust: 2 + (seed % 6) },
    clouds: { all: seed % 100 },
    dt: now,
    sys: { type: 2, id: 2000000, country: 'UN', sunrise, sunset },
    timezone: (seed % 24) - 12 * 3600,
    name: 'Location',
    cod: 200,
  };
}

export function mockForecast(lat, lon) {
  const cur = mockCurrent(lat, lon);
  const seed = seedFrom(`${lat.toFixed(2)}${lon.toFixed(2)}`);
  const list = [];
  const now = Math.floor(Date.now() / 1000);
  for (let i = 0; i < 40; i++) {
    const dt = now + i * 3 * 3600;
    const localSeed = seed + i * 7;
    const cond = pick(CONDITIONS, localSeed);
    const tempVar = Math.sin((i / 40) * Math.PI * 2) * 6;
    list.push({
      dt,
      main: {
        temp: cur.main.temp + tempVar,
        feels_like: cur.main.feels_like + tempVar,
        temp_min: cur.main.temp_min + tempVar,
        temp_max: cur.main.temp_max + tempVar,
        pressure: cur.main.pressure + (localSeed % 7) - 3,
        humidity: 30 + (localSeed % 60),
      },
      weather: [{ ...cond }],
      clouds: { all: localSeed % 100 },
      wind: { speed: 1 + (localSeed % 8), deg: localSeed % 360 },
      visibility: 8000 + (localSeed % 2000),
      pop: cond.main === 'Rain' || cond.main === 'Thunderstorm' ? 0.4 + (localSeed % 5) * 0.1 : (localSeed % 10) * 0.05,
      sys: { pod: new Date(dt * 1000).getHours() < 19 && new Date(dt * 1000).getHours() > 6 ? 'd' : 'n' },
      dt_txt: new Date(dt * 1000).toISOString().replace('T', ' ').slice(0, 19),
    });
  }
  return {
    cod: '200',
    message: 0,
    cnt: 40,
    list,
    city: {
      id: seed,
      name: cur.name,
      coord: { lat, lon },
      country: 'UN',
      timezone: cur.timezone,
      sunrise: cur.sys.sunrise,
      sunset: cur.sys.sunset,
    },
  };
}

export function mockAirPollution(lat, lon) {
  const seed = seedFrom(`${lat.toFixed(2)}${lon.toFixed(2)}air`);
  const aqi = 1 + (seed % 5);
  return {
    coord: { lon, lat },
    list: [
      {
        main: { aqi },
        components: {
          co: 200 + (seed % 400),
          no: 5 + (seed % 20),
          no2: 10 + (seed % 40),
          o3: 40 + (seed % 80),
          so2: 5 + (seed % 20),
          pm2_5: 5 + (seed % 35),
          pm10: 10 + (seed % 50),
          nh3: 2 + (seed % 10),
        },
        dt: Math.floor(Date.now() / 1000),
      },
    ],
  };
}

// OpenWeather One Call style payload (mock) — includes daily + hourly arrays
export function mockOneCall(lat, lon) {
  const cur = mockCurrent(lat, lon);
  const seed = seedFrom(`${lat.toFixed(2)}${lon.toFixed(2)}one`);
  const now = Math.floor(Date.now() / 1000);

  const hourly = Array.from({ length: 24 }, (_, i) => {
    const dt = now + i * 3600;
    const localSeed = seed + i * 13;
    const cond = pick(CONDITIONS, localSeed);
    const tempVar = Math.sin(((i + 8) / 24) * Math.PI * 2) * 7;
    return {
      dt,
      temp: cur.main.temp + tempVar,
      feels_like: cur.main.feels_like + tempVar,
      humidity: 30 + (localSeed % 60),
      wind_speed: 1 + (localSeed % 7),
      weather: [{ ...cond }],
      pop: cond.main === 'Rain' || cond.main === 'Thunderstorm' ? 0.4 + (localSeed % 5) * 0.1 : (localSeed % 10) * 0.05,
      pressure: cur.main.pressure + (localSeed % 7) - 3,
      uvi: Math.max(0, Math.sin(((i + 6) / 24) * Math.PI) * 9),
    };
  });

  const daily = Array.from({ length: 7 }, (_, i) => {
    const dt = now + i * 86400;
    const localSeed = seed + i * 101;
    const cond = pick(CONDITIONS, localSeed);
    const tempVar = Math.sin((i / 7) * Math.PI * 2) * 4;
    const dayTemp = cur.main.temp + tempVar + 3;
    const nightTemp = cur.main.temp + tempVar - 4;
    return {
      dt,
      sunrise: cur.sys.sunrise + i * 60,
      sunset: cur.sys.sunset + i * 60,
      moonrise: cur.sys.sunset + i * 120,
      moonset: cur.sys.sunrise + i * 120,
      moon_phase: ((i + (seed % 8)) % 8) / 8,
      temp: {
        day: dayTemp,
        min: nightTemp - 2,
        max: dayTemp + 2,
        night: nightTemp,
        eve: dayTemp - 2,
        morn: nightTemp + 1,
      },
      feels_like: { day: dayTemp + 1, night: nightTemp - 1, eve: dayTemp - 1, morn: nightTemp },
      pressure: cur.main.pressure + (localSeed % 7) - 3,
      humidity: 30 + (localSeed % 60),
      dew_point: cur.main.temp - 5,
      wind_speed: 1 + (localSeed % 7),
      wind_deg: localSeed % 360,
      weather: [{ ...cond }],
      clouds: localSeed % 100,
      pop: cond.main === 'Rain' || cond.main === 'Thunderstorm' ? 0.5 + (localSeed % 4) * 0.1 : (localSeed % 10) * 0.05,
      uvi: Math.max(0, 4 + (localSeed % 6)),
      rain: cond.main === 'Rain' ? 1 + (localSeed % 8) : undefined,
    };
  });

  return {
    lat,
    lon,
    timezone: cur.timezone,
    timezone_offset: cur.timezone,
    current: {
      ...cur.main,
      dt: now,
      sunrise: cur.sys.sunrise,
      sunset: cur.sys.sunset,
      temp: cur.main.temp,
      feels_like: cur.main.feels_like,
      pressure: cur.main.pressure,
      humidity: cur.main.humidity,
      dew_point: cur.main.temp - 5,
      uvi: 4 + (seed % 5),
      clouds: cur.clouds.all,
      visibility: cur.visibility,
      wind_speed: cur.wind.speed,
      wind_deg: cur.wind.deg,
      weather: cur.weather,
    },
    minutely: [],
    hourly,
    daily,
    alerts: seed % 5 === 0
      ? [
          {
            sender_name: 'Aether Weather',
            event: 'Severe Weather Advisory',
            start: now,
            end: now + 12 * 3600,
            description: 'Heavy rain and strong winds expected. Take precautions and avoid unnecessary travel.',
            tags: ['rain', 'wind'],
          },
        ]
      : [],
  };
}
