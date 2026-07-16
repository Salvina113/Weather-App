import {
  WiDaySunny,
  WiNightClear,
  WiDayCloudy,
  WiNightAltCloudy,
  WiCloud,
  WiCloudy,
  WiRain,
  WiNightAltRain,
  WiDayRain,
  WiSnow,
  WiNightAltSnow,
  WiThunderstorm,
  WiNightAltThunderstorm,
  WiFog,
  WiNightFog,
} from 'react-icons/wi';
import { categoryFromId, isDayTime } from '../../utils/weather.js';

// Maps an OpenWeatherMap condition id + day/night flag to a crisp weather icon.
export function WeatherIcon({ id, icon, main, size = 64, day, sunrise, sunset, now, className = '' }) {
  const category = categoryFromId(id);
  const isDay = day != null ? day : isDayTime(now || Date.now() / 1000, sunrise, sunset);
  const props = { size, className };

  switch (category) {
    case 'clear':
      return isDay ? <WiDaySunny {...props} /> : <WiNightClear {...props} />;
    case 'clouds':
      if (icon === '02d' || icon === '02n') return isDay ? <WiDayCloudy {...props} /> : <WiNightAltCloudy {...props} />;
      if (icon === '03d' || icon === '03n') return <WiCloud {...props} />;
      return <WiCloudy {...props} />;
    case 'rain':
      if (icon === '10d') return <WiDayRain {...props} />;
      if (icon === '10n') return <WiNightAltRain {...props} />;
      return isDay ? <WiDayRain {...props} /> : <WiNightAltRain {...props} />;
    case 'snow':
      return isDay ? <WiSnow {...props} /> : <WiNightAltSnow {...props} />;
    case 'thunderstorm':
      return isDay ? <WiThunderstorm {...props} /> : <WiNightAltThunderstorm {...props} />;
    case 'fog':
      return isDay ? <WiFog {...props} /> : <WiNightFog {...props} />;
    default:
      return isDay ? <WiDaySunny {...props} /> : <WiNightClear {...props} />;
  }
}

export default WeatherIcon;
