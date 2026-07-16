// Central place for runtime configuration. The OpenWeatherMap key is read from
// the Vite env (VITE_OWM_API_KEY). If absent, the app gracefully falls back to
// bundled realistic mock data so it always runs.

export const OWM_API_KEY = import.meta.env.VITE_OWM_API_KEY || '';
export const OWM_BASE = 'https://api.openweathermap.org/data/2.5';
export const OWM_GEO = 'https://api.openweathermap.org/geo/1.0';
export const OWM_AIR = 'https://api.openweathermap.org/data/2.5/air_pollution';
export const OWM_ONECALL = 'https://api.openweathermap.org/data/3.0/onecall';

export const HAS_API_KEY = Boolean(OWM_API_KEY && OWM_API_KEY.length > 10);

export const UNITS = {
  metric: { temp: '°C', speed: 'm/s', label: 'Celsius' },
  imperial: { temp: '°F', speed: 'mph', label: 'Fahrenheit' },
  standard: { temp: 'K', speed: 'm/s', label: 'Kelvin' },
};

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
];
