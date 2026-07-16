import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { convertTemp, formatHour } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { WeatherIcon } from './WeatherIcon.jsx';

// Horizontal scrollable 24-hour forecast strip with temperature + rain chance.
export default function HourlyForecast({ data }) {
  const { language, units } = useSettings();
  const fromUnits = data.apiUnits || units;
  const hourly = (data.oneCall?.hourly || []).slice(0, 24);
  if (!hourly.length) return null;

  return (
    <section>
      <SectionTitle title={t(language, 'hourly')} />
      <GlassCard hover={false} className="p-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {hourly.map((h, i) => {
            const temp = convertTemp(h.temp, fromUnits, units);
            const isDay = h.weather[0].icon?.endsWith('d');
            return (
              <div
                key={h.dt}
                className="flex flex-col items-center gap-1 min-w-[64px] py-2 px-1 rounded-2xl hover:bg-white/5 transition"
              >
                <span className="text-xs text-tertiary">
                  {i === 0 ? 'Now' : formatHour(h.dt, data.current.timezone, language)}
                </span>
                <WeatherIcon id={h.weather[0].id} icon={h.weather[0].icon} size={36} day={isDay} className="text-sky-300" />
                <span className="text-sm font-semibold text-primary">{temp}°</span>
                <span className="text-[10px] text-sky-400">{Math.round((h.pop || 0) * 100)}%</span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </section>
  );
}
