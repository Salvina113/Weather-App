import {
  FiDroplet,
  FiWind,
  FiCompass,
  FiEye,
  FiThermometer,
  FiCloud,
} from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { convertTemp, convertSpeed } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';
import StatTile from '../ui/StatTile.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Grid of detailed current-condition metrics.
export default function WeatherDetails({ data }) {
  const { language, units } = useSettings();
  const cur = data.current;
  const fromUnits = data.apiUnits || units;
  const main = cur.main;
  const wind = cur.wind;

  const tiles = [
    {
      icon: <FiThermometer />,
      label: t(language, 'feelsLike'),
      value: `${convertTemp(main.feels_like, fromUnits, units)}${UNITS[units].temp}`,
      accent: 'text-orange-400',
    },
    {
      icon: <FiDroplet />,
      label: t(language, 'humidity'),
      value: `${main.humidity}%`,
      sub: main.humidity > 70 ? 'Humid' : main.humidity < 30 ? 'Dry' : 'Comfortable',
      accent: 'text-sky-400',
    },
    {
      icon: <FiWind />,
      label: t(language, 'wind'),
      value: `${convertSpeed(wind.speed, fromUnits, units)} ${UNITS[units].speed}`,
      sub: `${wind.deg || 0}°`,
      accent: 'text-teal-400',
    },
    {
      icon: <FiCompass />,
      label: t(language, 'pressure'),
      value: `${main.pressure}`,
      sub: 'hPa',
      accent: 'text-violet-400',
    },
    {
      icon: <FiEye />,
      label: t(language, 'visibility'),
      value: `${Math.round((cur.visibility || 10000) / 1000)}`,
      sub: 'km',
      accent: 'text-cyan-400',
    },
    {
      icon: <FiCloud />,
      label: 'Cloud Cover',
      value: `${cur.clouds?.all ?? 0}%`,
      accent: 'text-slate-300',
    },
  ];

  return (
    <section>
      <SectionTitle title={t(language, 'current')} />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {tiles.map((tile, i) => (
          <StatTile key={tile.label} {...tile} />
        ))}
      </div>
    </section>
  );
}
