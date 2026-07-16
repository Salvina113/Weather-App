import { motion } from 'framer-motion';
import { FiStar, FiMapPin } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { WeatherIcon } from './WeatherIcon.jsx';
import { convertTemp } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';

// Hero card showing the current temperature, condition, and city.
export default function CurrentWeather({ data, isFavorite, onToggleFavorite }) {
  const { language, units } = useSettings();
  const cur = data.current;
  const weather = cur.weather[0];
  const temp = convertTemp(cur.main.temp, data.apiUnits || units, units);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="glass-strong rounded-3xl p-6 sm:p-8 relative overflow-hidden"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-secondary text-sm">
            <FiMapPin /> <span>{data.location?.name}{data.location?.country ? `, ${data.location.country}` : ''}</span>
          </div>
          <h1 className="mt-1 text-3xl sm:text-5xl font-bold text-primary tracking-tight">
            {temp}
            <span className="text-2xl sm:text-3xl text-secondary ml-1">{UNITS[units].temp}</span>
          </h1>
          <p className="mt-1 text-lg text-secondary capitalize">{weather.description}</p>
          <p className="text-sm text-tertiary mt-0.5">
            {t(language, 'feelsLike')}: {convertTemp(cur.main.feels_like, data.apiUnits || units, units)}
            {UNITS[units].temp}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
            <WeatherIcon
              id={weather.id}
              icon={weather.icon}
              size={96}
              day
              className="text-sky-400 drop-shadow-[0_0_25px_rgba(56,189,248,0.4)]"
            />
          </motion.div>
          <button
            onClick={onToggleFavorite}
            className="p-2 rounded-xl glass text-secondary hover:text-amber-400 transition"
            aria-label={isFavorite ? t(language, 'removeFromFavorites') : t(language, 'addToFavorites')}
            title={isFavorite ? t(language, 'removeFromFavorites') : t(language, 'addToFavorites')}
          >
            <FiStar className={isFavorite ? 'fill-amber-400 text-amber-400' : ''} size={20} />
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <MiniStat label={t(language, 'humidity')} value={`${cur.main.humidity}%`} />
        <MiniStat
          label={t(language, 'wind')}
          value={`${cur.wind.speed} ${UNITS[units].speed}`}
        />
        <MiniStat label={t(language, 'feelsLike')} value={`${convertTemp(cur.main.feels_like, data.apiUnits || units, units)}${UNITS[units].temp}`} />
      </div>
    </motion.div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="glass rounded-2xl p-3 text-center">
      <div className="text-xs uppercase tracking-wide text-tertiary">{label}</div>
      <div className="text-lg font-semibold text-primary mt-0.5">{value}</div>
    </div>
  );
}
