// Astronomy calculations: moon phase, moon illumination, and a simple
// star-visibility score. All deterministic — no external API required.

const LUNAR_CYCLE_DAYS = 29.530588853;

export function moonPhase(date = new Date()) {
  // Julian day
  const julian = date.getTime() / 86400000 + 2440587.5;
  const daysSinceNew = (julian - 2451550.1) % LUNAR_CYCLE_DAYS;
  const phase = (daysSinceNew + LUNAR_CYCLE_DAYS) % LUNAR_CYCLE_DAYS;
  const fraction = phase / LUNAR_CYCLE_DAYS;
  const illumination = (1 - Math.cos(fraction * 2 * Math.PI)) / 2;
  let name = 'New Moon';
  if (fraction < 0.03 || fraction > 0.97) name = 'New Moon';
  else if (fraction < 0.22) name = 'Waxing Crescent';
  else if (fraction < 0.28) name = 'First Quarter';
  else if (fraction < 0.47) name = 'Waxing Gibbous';
  else if (fraction < 0.53) name = 'Full Moon';
  else if (fraction < 0.72) name = 'Waning Gibbous';
  else if (fraction < 0.78) name = 'Last Quarter';
  else name = 'Waning Crescent';
  return { fraction, illumination, name };
}

export function moonPhaseEmoji(name) {
  const map = {
    'New Moon': '🌑',
    'Waxing Crescent': '🌒',
    'First Quarter': '🌓',
    'Waxing Gibbous': '🌔',
    'Full Moon': '🌕',
    'Waning Gibbous': '🌖',
    'Last Quarter': '🌗',
    'Waning Crescent': '🌘',
  };
  return map[name] || '🌙';
}

// Estimate next full moon date
export function nextFullMoon(date = new Date()) {
  let d = new Date(date);
  for (let i = 0; i < 30; i++) {
    const p = moonPhase(d);
    if (p.name === 'Full Moon') return d;
    d = new Date(d.getTime() + 24 * 3600 * 1000);
  }
  return null;
}

// Star visibility 0-100 based on cloud cover and humidity
export function starVisibility(clouds = 0, humidity = 50, isNight = true) {
  if (!isNight) return 0;
  const cloudFactor = Math.max(0, 100 - clouds);
  const humidityFactor = Math.max(0, 100 - (humidity - 40) * 1.2);
  return Math.round((cloudFactor * 0.7 + humidityFactor * 0.3));
}
