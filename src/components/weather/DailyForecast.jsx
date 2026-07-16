import { motion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { convertTemp, formatDay } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { WeatherIcon } from './WeatherIcon.jsx';

// 7-day forecast list with min/max temps, condition icons, and rain chance.
export default function DailyForecast({ data }) {
  const { language, units } = useSettings();
  const fromUnits = data.apiUnits || units;
  const daily = (data.oneCall?.daily || []).slice(0, 7);
  if (!daily.length) return null;

  // For the temperature bar range we need global min/max across the week
  const allTemps = daily.flatMap((d) => [d.temp.min, d.temp.max]);
  const globalMin = Math.min(...allTemps);
  const globalMax = Math.max(...allTemps);
  const range = Math.max(globalMax - globalMin, 1);

  return (
    <section>
      <SectionTitle title={t(language, 'daily')} />
      <GlassCard hover={false} className="p-4 sm:p-5">
        <div className="flex flex-col gap-1">
          {daily.map((d, i) => {
            const minT = convertTemp(d.temp.min, fromUnits, units);
            const maxT = convertTemp(d.temp.max, fromUnits, units);
            const leftPct = ((d.temp.min - globalMin) / range) * 100;
            const widthPct = ((d.temp.max - d.temp.min) / range) * 100;
            const isDay = true;
            return (
              <motion.div
                key={d.dt}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="grid grid-cols-[3.5rem_2.5rem_1fr_2.5rem_2.5rem] items-center gap-2 py-2 px-2 rounded-xl hover:bg-white/5 transition"
              >
                <span className="text-sm font-medium text-primary">
                  {i === 0 ? 'Today' : formatDay(d.dt, data.current.timezone, language)}
                </span>
                <WeatherIcon id={d.weather[0].id} icon={d.weather[0].icon} size={32} day={isDay} className="text-sky-300" />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-tertiary w-7 text-right">{minT}°</span>
                  <div className="relative flex-1 h-1.5 rounded-full bg-white/10">
                    <div
                      className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 to-orange-400"
                      style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 8)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-primary w-7">{maxT}°</span>
                </div>
                <span className="text-xs text-sky-400 text-center">{Math.round((d.pop || 0) * 100)}%</span>
                <span className="text-xs text-secondary capitalize truncate hidden sm:block">
                  {d.weather[0].description}
                </span>
              </motion.div>
            );
          })}
        </div>
      </GlassCard>
    </section>
  );
}
