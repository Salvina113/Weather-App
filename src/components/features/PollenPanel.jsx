import { FiDroplet } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { pollenLabel } from '../../utils/weather.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Estimated pollen level derived from temperature, humidity, wind and season.
// Tree pollen rises in spring; grass pollen peaks in early summer.
export default function PollenPanel({ data }) {
  const { language } = useSettings();
  const temp = data.current.main.temp;
  const humidity = data.current.main.humidity;
  const wind = data.current.wind?.speed ?? 0;
  const month = new Date().getMonth(); // 0-11

  let level = 0;
  // Seasonal baseline (northern hemisphere)
  if (month >= 2 && month <= 5) level += 2; // spring: tree pollen
  else if (month >= 5 && month <= 7) level += 2; // summer: grass pollen
  else if (month >= 8 && month <= 10) level += 1; // autumn: weed pollen
  // Weather modifiers
  if (temp > 15 && temp < 30) level += 1;
  if (humidity < 50) level += 1;
  if (humidity > 80) level -= 1;
  if (wind > 5) level += 1;
  if (data.current.weather[0].main === 'Rain') level -= 2; // rain washes pollen
  level = Math.max(0, Math.min(4, level));

  const colors = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];
  const color = colors[level];
  const label = pollenLabel(level);

  const types = [
    { name: 'Tree', level: month >= 2 && month <= 5 ? Math.min(4, level + 1) : Math.max(0, level - 2) },
    { name: 'Grass', level: month >= 5 && month <= 7 ? Math.min(4, level + 1) : Math.max(0, level - 1) },
    { name: 'Weed', level: month >= 8 && month <= 10 ? Math.min(4, level + 1) : Math.max(0, level - 2) },
  ];

  return (
    <section>
      <SectionTitle icon={<FiDroplet />} title={t(language, 'pollen')} />
      <GlassCard hover={false} className="p-5">
        <div className="flex items-center gap-4">
          <div className="text-4xl" style={{ color }}>
            <FiDroplet />
          </div>
          <div>
            <div className="text-2xl font-bold text-primary" style={{ color }}>
              {label}
            </div>
            <p className="text-xs text-secondary mt-0.5">
              {level >= 3 ? 'Sensitive individuals should limit outdoor exposure.' : level >= 2 ? 'Moderate pollen — take antihistamines if needed.' : 'Low pollen levels — enjoy the outdoors!'}
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {types.map((ty) => (
            <div key={ty.name}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-secondary">{ty.name} Pollen</span>
                <span className="text-tertiary">{pollenLabel(ty.level)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${(ty.level / 4) * 100}%`, backgroundColor: colors[ty.level] }}
                />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </section>
  );
}
