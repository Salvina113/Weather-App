// Rule-based AI weather assistant. Answers natural-language questions about
// the loaded weather data using deterministic logic — no external API key
// required. Mimics the helpful, concise tone of an assistant.

import { aqiInfo, uvInfo } from '../utils/weather.js';

const KEYWORDS = {
  rain: ['rain', 'rainy', 'umbrella', 'wet', 'drizzle', 'shower', 'downpour'],
  snow: ['snow', 'snowy', 'blizzard', 'sleet'],
  thunder: ['thunder', 'storm', 'lightning', 'thunderstorm'],
  travel: ['travel', 'drive', 'driving', 'road', 'trip', 'flight', 'fly'],
  sports: ['sport', 'run', 'running', 'jog', 'cycle', 'cycling', 'hike', 'hiking', 'outdoor', 'football', 'tennis', 'gym'],
  hot: ['hot', 'heat', 'heatwave', 'warm', 'sweat'],
  cold: ['cold', 'chilly', 'freeze', 'freezing', 'frost'],
  clothes: ['wear', 'clothes', 'clothing', 'dress', 'outfit', 'jacket'],
  uv: ['uv', 'sunscreen', 'sunburn', 'sun'],
  aqi: ['air quality', 'pollution', 'aqi', 'smog', 'asthma', 'pollen'],
  wind: ['wind', 'windy', 'breeze', 'gale'],
  humidity: ['humidity', 'humid', 'muggy', 'damp'],
  flood: ['flood', 'flooding'],
  cyclone: ['cyclone', 'hurricane', 'typhoon'],
  good: ['good', 'nice', 'great', 'bad', 'terrible', 'awful'],
  sunrise: ['sunrise', 'sunset', 'sun rise', 'sun set', 'dawn', 'dusk'],
  temperature: ['temperature', 'temp', 'degrees', 'how hot', 'how cold'],
};

function hasAny(text, group) {
  return group.some((k) => text.includes(k));
}

function pct(n) {
  return `${Math.round((n || 0) * 100)}%`;
}

export function generateAnswer(question, data) {
  if (!question || !question.trim()) return 'Please ask me a question about the weather.';
  if (!data || !data.current) return 'Load a city first, then ask me about its weather.';

  const q = question.toLowerCase();
  const cur = data.current;
  const oneCall = data.oneCall || {};
  const air = data.air || {};
  const hourly = oneCall.hourly || [];
  const daily = oneCall.daily || [];
  const alerts = oneCall.alerts || [];
  const weather = cur.weather?.[0] || {};
  const main = cur.main || {};
  const wind = cur.wind || {};
  const city = data.location?.name || 'this location';

  const temp = Math.round(main.temp);
  const feels = Math.round(main.feels_like);
  const humidity = main.humidity ?? 0;
  const windSpeed = wind.speed ?? 0;
  const aqi = air.list?.[0]?.main?.aqi;
  const todayRain = Math.max(...hourly.slice(0, 24).map((h) => h.pop || 0));
  const next24Rain = todayRain;
  const todayCond = daily[0]?.weather?.[0]?.main || weather.main;

  if (hasAny(q, KEYWORDS.flood)) {
    const risk = todayRain > 0.6 && humidity > 80 ? 'elevated' : todayRain > 0.3 ? 'low' : 'minimal';
    return `Flood risk in ${city} over the next 24h is ${risk}. Rain probability is ${pct(next24Rain)} and humidity is ${humidity}%. ${risk === 'elevated' ? 'Avoid low-lying areas and monitor local advisories.' : 'No significant flooding expected.'}`;
  }
  if (hasAny(q, KEYWORDS.cyclone)) {
    const storm = alerts.some((a) => /cyclone|hurricane|typhoon|storm/i.test(a.event));
    return storm
      ? `There is an active cyclone/storm alert for ${city}. Stay indoors, follow evacuation orders, and keep emergency supplies ready.`
      : `No cyclone or hurricane alerts for ${city} right now. Wind speeds are ${windSpeed} ${data.units?.speed || 'm/s'}.`;
  }
  if (hasAny(q, KEYWORDS.rain)) {
    const willRain = next24Rain >= 0.3;
    const peakHour = hourly.slice(0, 24).reduce((best, h) => (h.pop > best.pop ? h : best), { pop: 0, dt: 0 });
    return willRain
      ? `Yes, rain is likely in ${city} today. Chance peaks at ${pct(peakHour.pop)}. ${peakHour.dt ? `Heaviest around ${new Date(peakHour.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : ''} Carry an umbrella and waterproof shoes.`
      : `Rain is unlikely in ${city} today (chance ${pct(next24Rain)}). You can leave the umbrella at home.`;
  }
  if (hasAny(q, KEYWORDS.snow)) {
    return todayCond === 'Snow'
      ? `Snow is expected in ${city} today. Dress warmly in layers, wear waterproof boots, and drive carefully.`
      : `No snow expected in ${city} today. Conditions are ${weather.description || todayCond}.`;
  }
  if (hasAny(q, KEYWORDS.thunder)) {
    const t = alerts.some((a) => /thunder|storm/i.test(a.event)) || todayCond === 'Thunderstorm';
    return t
      ? `Thunderstorms are forecast for ${city}. Avoid open areas and water, and postpone outdoor activities.`
      : `No thunderstorms expected in ${city} today.`;
  }
  if (hasAny(q, KEYWORDS.travel)) {
    const issues = [];
    if (todayRain > 0.5) issues.push('heavy rain reducing visibility');
    if (windSpeed > 8) issues.push('strong winds');
    if (todayCond === 'Thunderstorm') issues.push('thunderstorms');
    if (todayCond === 'Snow') issues.push('snow/icy roads');
    if (issues.length) return `Travelling in ${city} today may be challenging due to ${issues.join(', ')}. Delay non-essential trips or drive cautiously.`;
    return `Conditions in ${city} are good for travelling today: ${weather.description}, ${temp}°, light winds. Safe travels!`;
  }
  if (hasAny(q, KEYWORDS.sports)) {
    const blockers = [];
    if (todayRain > 0.5) blockers.push('rain');
    if (windSpeed > 8) blockers.push('strong wind');
    if (aqi && aqi >= 4) blockers.push('poor air quality');
    if (temp > 38) blockers.push('extreme heat');
    if (temp < -5) blockers.push('extreme cold');
    if (blockers.length) return `Outdoor sports in ${city} today are not ideal due to ${blockers.join(', ')}. Consider indoor activities instead.`;
    return `Great day for outdoor sports in ${city}! ${weather.description}, ${temp}°, ${windSpeed} ${data.units?.speed || 'm/s'} wind, ${aqi ? aqiInfo(aqi).label.toLowerCase() : 'moderate'} air. Stay hydrated.`;
  }
  if (hasAny(q, KEYWORDS.clothes)) {
    return clothingRecommendation(temp, todayCond, windSpeed, humidity);
  }
  if (hasAny(q, KEYWORDS.hot) || hasAny(q, KEYWORDS.cold) || hasAny(q, KEYWORDS.temperature)) {
    return `It's ${temp}${data.units?.temp || '°'} in ${city}, feeling like ${feels}${data.units?.temp || '°'}. Conditions: ${weather.description}.`;
  }
  if (hasAny(q, KEYWORDS.uv)) {
    const uv = oneCall.current?.uvi ?? daily[0]?.uvi ?? 0;
    const info = uvInfo(uv);
    return `UV index in ${city} is ${uv} (${info.label}). ${info.advice}`;
  }
  if (hasAny(q, KEYWORDS.aqi)) {
    if (aqi == null) return `Air quality data is unavailable for ${city}.`;
    const info = aqiInfo(aqi);
    return `Air Quality Index in ${city} is ${aqi} (${info.label}). ${info.advice}`;
  }
  if (hasAny(q, KEYWORDS.wind)) {
    return `Wind in ${city} is ${windSpeed} ${data.units?.speed || 'm/s'} from ${wind.deg || 0}°. ${windSpeed > 8 ? 'It may feel breezy — secure loose items.' : 'Calm to gentle breeze.'}`;
  }
  if (hasAny(q, KEYWORDS.humidity)) {
    return `Humidity in ${city} is ${humidity}%. ${humidity > 70 ? 'It feels muggy and damp.' : humidity < 30 ? 'Air is dry — moisturise and drink water.' : 'Comfortable humidity levels.'}`;
  }
  if (hasAny(q, KEYWORDS.sunrise)) {
    return `Sunrise at ${new Date((cur.sys?.sunrise || 0) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} and sunset at ${new Date((cur.sys?.sunset || 0) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} in ${city}.`;
  }
  if (hasAny(q, KEYWORDS.good)) {
    const score = weatherScore(temp, todayRain, windSpeed, aqi);
    if (score >= 70) return `It's a great day in ${city}! ${weather.description}, ${temp}°, low rain chance. Enjoy!`;
    if (score >= 40) return `It's an okay day in ${city}. ${weather.description}, ${temp}°. Some activities may be affected.`;
    return `It's not a great day in ${city}. ${weather.description}, ${temp}°, ${pct(next24Rain)} rain chance. Best to stay cosy indoors.`;
  }
  // default summary
  return `In ${city} right now: ${weather.description}, ${temp}${data.units?.temp || '°'} (feels like ${feels}${data.units?.temp || '°'}), humidity ${humidity}%, wind ${windSpeed} ${data.units?.speed || 'm/s'}, rain chance ${pct(next24Rain)}. Ask me about rain, travel, sports, clothing, UV, air quality and more!`;
}

function weatherScore(temp, rain, wind, aqi) {
  let s = 100;
  if (temp < 10 || temp > 32) s -= 15;
  if (temp < 0 || temp > 38) s -= 20;
  s -= rain * 40;
  if (wind > 8) s -= 15;
  if (aqi && aqi >= 4) s -= 20;
  return Math.max(0, Math.min(100, Math.round(s)));
}

export function clothingRecommendation(temp, condition, wind, humidity) {
  const items = [];
  if (temp <= 0) items.push('heavy winter coat', 'thermal layers', 'gloves', 'scarf', 'warm hat');
  else if (temp <= 10) items.push('warm jacket', 'sweater', 'long pants');
  else if (temp <= 18) items.push('light jacket or hoodie', 'long-sleeve shirt');
  else if (temp <= 26) items.push('t-shirt', 'light trousers or jeans');
  else items.push('light breathable clothing', 'shorts', 'cap or hat');

  if (condition === 'Rain' || condition === 'Thunderstorm' || condition === 'Drizzle') items.push('waterproof jacket', 'umbrella');
  if (condition === 'Snow') items.push('waterproof boots', 'thermal socks');
  if (wind > 8) items.push('windbreaker');
  if (humidity > 75 && temp > 22) items.push('moisture-wicking fabrics');
  if (temp > 28) items.push('sunglasses', 'sunscreen');
  const tip = `Recommended for ${temp}°, ${condition}: ${items.join(', ')}.`;
  return tip;
}

export function travelRecommendation(data) {
  if (!data?.oneCall?.daily?.[0]) return 'Check the forecast and plan outdoor activities on clear, mild days.';
  const d = data.oneCall.daily[0];
  const temp = Math.round(d.temp.day);
  const cond = d.weather[0].main;
  const pop = d.pop || 0;
  if (pop > 0.5) return `Travelling today? Expect rain (${pct(pop)}). Pack waterproofs and allow extra journey time.`;
  if (cond === 'Thunderstorm') return 'Avoid travel if possible — thunderstorms forecast. Check flight/road updates.';
  if (temp > 35) return 'Hot conditions — travel early morning or evening, carry water, and never leave anyone in a parked car.';
  if (temp < 0) return 'Freezing conditions — dress warmly, check for ice on roads, and allow extra time.';
  if (cond === 'Clear' || cond === 'Clouds') return 'Good travelling conditions — clear skies and mild temperatures. Have a safe trip!';
  return 'Conditions are acceptable for travel. Check local updates before long journeys.';
}

export function fitnessRecommendation(data) {
  if (!data?.current) return '';
  const t = Math.round(data.current.main.temp);
  const aqi = data.air?.list?.[0]?.main?.aqi;
  const wind = data.current.wind?.speed ?? 0;
  const pop = Math.max(...(data.oneCall?.hourly || []).slice(0, 12).map((h) => h.pop || 0));
  const tips = [];
  if (aqi && aqi >= 4) tips.push('Air quality is poor — exercise indoors today.');
  else if (aqi && aqi === 3) tips.push('Air quality is moderate — keep runs short and avoid main roads.');
  if (t > 35) tips.push('Extreme heat — workout indoors or swim, avoid midday exertion.');
  else if (t > 28) tips.push('Warm — hydrate well and prefer shaded or water-based activities.');
  else if (t < -5) tips.push('Very cold — warm up thoroughly and cover extremities.');
  if (pop > 0.5) tips.push('Rain likely — consider indoor workouts.');
  if (wind > 10) tips.push('Windy — cycling and outdoor ball sports may be difficult.');
  if (!tips.length) tips.push('Great conditions for outdoor exercise — go for a run, cycle, or walk!');
  return tips.join(' ');
}

export function farmingRecommendation(data) {
  if (!data?.oneCall?.daily) return '';
  const d = data.oneCall.daily.slice(0, 3);
  const rainTotal = d.reduce((s, x) => s + (x.rain || (x.pop || 0) * 5), 0);
  const avgTemp = d.reduce((s, x) => s + x.temp.day, 0) / d.length;
  const tips = [];
  if (rainTotal > 25) tips.push('Significant rainfall expected — delay irrigation and spraying, ensure drainage is clear.');
  else if (rainTotal < 5) tips.push('Dry spell ahead — schedule irrigation for early morning to reduce evaporation.');
  if (avgTemp > 32) tips.push('High temperatures — provide shade for livestock and increase watering frequency.');
  if (avgTemp < 5) tips.push('Frost risk — protect sensitive crops with covers and move livestock to shelter.');
  const wind = Math.max(...d.map((x) => x.wind_speed || 0));
  if (wind > 8) tips.push('Windy conditions — avoid pesticide spraying to prevent drift.');
  if (!tips.length) tips.push('Conditions are favourable for most field operations over the next 3 days.');
  return tips.join(' ');
}

export function stormPrediction(data) {
  if (!data?.oneCall) return { risk: 'unknown', detail: '' };
  const alerts = data.oneCall.alerts || [];
  const hourly = data.oneCall.hourly || [];
  const daily = data.oneCall.daily || [];
  let risk = 'low';
  const factors = [];
  if (alerts.length) {
    risk = 'high';
    factors.push(`${alerts.length} active weather alert(s): ${alerts.map((a) => a.event).join(', ')}`);
  }
  const maxWind = Math.max(...hourly.slice(0, 24).map((h) => h.wind_speed || 0), 0);
  if (maxWind > 12) {
    risk = risk === 'high' ? 'high' : 'moderate';
    factors.push(`strong winds up to ${maxWind} ${data.units?.speed || 'm/s'}`);
  }
  const maxRain = Math.max(...hourly.slice(0, 24).map((h) => h.pop || 0), 0);
  if (maxRain > 0.7) {
    risk = risk === 'high' ? 'high' : 'moderate';
    factors.push(`high rain probability (${pct(maxRain)})`);
  }
  const thunder = daily.some((d) => d.weather[0].main === 'Thunderstorm');
  if (thunder) {
    risk = 'high';
    factors.push('thunderstorm in forecast');
  }
  return {
    risk,
    detail: factors.length ? factors.join('; ') : 'No severe weather expected in the next 24-48 hours.',
  };
}
