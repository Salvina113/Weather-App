// Weather condition code helpers — maps OpenWeatherMap condition ids to
// canonical categories used for animations, backgrounds, icons and grouping.

export const WEATHER_CATEGORIES = {
  thunderstorm: 'thunderstorm',
  drizzle: 'rain',
  rain: 'rain',
  snow: 'snow',
  mist: 'fog',
  smoke: 'fog',
  haze: 'fog',
  dust: 'fog',
  fog: 'fog',
  sand: 'fog',
  ash: 'fog',
  squall: 'fog',
  tornado: 'fog',
  clear: 'clear',
  clouds: 'clouds',
};

export function categoryFromId(id) {
  if (id == null) return 'clear';
  if (id >= 200 && id < 300) return 'thunderstorm';
  if (id >= 300 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id >= 700 && id < 800) return 'fog';
  if (id === 800) return 'clear';
  if (id > 800 && id < 900) return 'clouds';
  return 'clear';
}

export function categoryFromMain(main) {
  const m = (main || '').toLowerCase();
  if (m.includes('thunder')) return 'thunderstorm';
  if (m.includes('drizzle')) return 'rain';
  if (m.includes('rain')) return 'rain';
  if (m.includes('snow')) return 'snow';
  if (['mist', 'smoke', 'haze', 'dust', 'fog', 'sand', 'ash', 'squall', 'tornado'].includes(m)) return 'fog';
  if (m === 'clear') return 'clear';
  if (m.includes('cloud')) return 'clouds';
  return 'clear';
}

export function isDayTime(nowMs, sunriseMs, sunsetMs) {
  if (!sunriseMs || !sunsetMs) return true;
  return nowMs >= sunriseMs && nowMs < sunsetMs;
}

// Convert temperature between units
export function convertTemp(value, from, to) {
  if (value == null || Number.isNaN(value)) return null;
  let c;
  if (from === 'metric') c = value;
  else if (from === 'imperial') c = (value - 32) * (5 / 9);
  else c = value - 273.15;
  if (to === 'metric') return Math.round(c);
  if (to === 'imperial') return Math.round(c * 9 / 5 + 32);
  if (to === 'standard') return Math.round(c + 273.15);
  return Math.round(c);
}

export function convertSpeed(value, from, to) {
  if (value == null) return null;
  if (from === to) return Math.round(value * 10) / 10;
  if (from === 'metric' && to === 'imperial') return Math.round(value * 2.23694 * 10) / 10;
  if (from === 'imperial' && to === 'metric') return Math.round(value / 2.23694 * 10) / 10;
  return Math.round(value * 10) / 10;
}

export function formatTime(ms, timezone = 0, lang = 'en', withMinutes = true) {
  if (!ms) return '--';
  const date = new Date(ms * 1000);
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const local = new Date(utc + timezone * 1000);
  return local.toLocaleTimeString(lang, {
    hour: '2-digit',
    minute: withMinutes ? '2-digit' : undefined,
  });
}

export function formatDay(ms, timezone = 0, lang = 'en') {
  if (!ms) return '--';
  const date = new Date(ms * 1000);
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const local = new Date(utc + timezone * 1000);
  return local.toLocaleDateString(lang, { weekday: 'short' });
}

export function formatDate(ms, timezone = 0, lang = 'en') {
  if (!ms) return '--';
  const date = new Date(ms * 1000);
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const local = new Date(utc + timezone * 1000);
  return local.toLocaleDateString(lang, { month: 'short', day: 'numeric' });
}

export function formatHour(ms, timezone = 0, lang = 'en') {
  if (!ms) return '--';
  const date = new Date(ms * 1000);
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const local = new Date(utc + timezone * 1000);
  const h = local.getHours();
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}${suffix}`;
}

// Sunrise/sunset progress 0..1 for the sun arc
export function sunProgress(nowMs, sunriseMs, sunsetMs) {
  if (!sunriseMs || !sunsetMs) return 0.5;
  if (nowMs < sunriseMs || nowMs > sunsetMs) return 0;
  return (nowMs - sunriseMs) / (sunsetMs - sunriseMs);
}

// AQI helpers
export function aqiInfo(aqi) {
  const map = {
    1: { label: 'Good', color: '#22c55e', advice: 'Air quality is satisfactory. Ideal for outdoor activities.' },
    2: { label: 'Fair', color: '#84cc16', advice: 'Acceptable air quality. Unusually sensitive people should limit prolonged exertion.' },
    3: { label: 'Moderate', color: '#eab308', advice: 'Sensitive groups should reduce prolonged outdoor exertion.' },
    4: { label: 'Poor', color: '#f97316', advice: 'Limit outdoor activity if you have respiratory conditions.' },
    5: { label: 'Very Poor', color: '#ef4444', advice: 'Avoid prolonged outdoor exertion. Wear a mask if needed.' },
  };
  return map[aqi] || map[1];
}

export function uvInfo(uv) {
  if (uv == null) return { label: 'Unknown', color: '#64748b', advice: '' };
  if (uv < 3) return { label: 'Low', color: '#22c55e', advice: 'Minimal sun protection required.' };
  if (uv < 6) return { label: 'Moderate', color: '#eab308', advice: 'Use sunscreen SPF 30+.' };
  if (uv < 8) return { label: 'High', color: '#f97316', advice: 'Protection essential. Avoid midday sun.' };
  if (uv < 11) return { label: 'Very High', color: '#ef4444', advice: 'Extra protection needed. Stay in shade.' };
  return { label: 'Extreme', color: '#a855f7', advice: 'Avoid being outside during midday hours.' };
}

export function pollenLabel(level) {
  const map = ['Very Low', 'Low', 'Moderate', 'High', 'Very High'];
  return map[level] || 'Low';
}

// Clamp helper for graphs
export function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}
