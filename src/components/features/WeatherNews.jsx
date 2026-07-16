import { FiGlobe, FiExternalLink } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Static, curated weather news feed. In a production app this would pull from
// a news API; here we provide relevant evergreen items so the section always
// has meaningful content.
const NEWS_ITEMS = [
  {
    title: 'Understanding the UV Index and Sun Safety',
    summary: 'The UV Index predicts ultraviolet strength. Levels above 6 require sunscreen, shade, and protective clothing. Check the index daily during summer months.',
    category: 'Health',
    tag: 'sun-safety',
  },
  {
    title: 'How Air Quality Affects Your Daily Run',
    summary: 'AQI above 100 can reduce lung function during exercise. Sensitive groups should move workouts indoors when pollution is moderate or worse.',
    category: 'Fitness',
    tag: 'air-quality',
  },
  {
    title: 'Reading Weather Radar Like a Pro',
    summary: 'Radar reflectivity shows rain intensity in dBZ. Greens mean light rain, oranges heavy, and reds indicate severe downpours or hail.',
    category: 'Education',
    tag: 'radar',
  },
  {
    title: 'Preparing for Severe Thunderstorms',
    summary: 'When thunder roars, go indoors. Avoid windows, unplug sensitive electronics, and keep a battery-powered radio for emergency updates.',
    category: 'Safety',
    tag: 'storms',
  },
  {
    title: 'Why the Jet Stream Drives Your Weather',
    summary: 'The jet stream steers storms and fronts. A wavy jet brings temperature swings; a flat jet means stable, predictable conditions.',
    category: 'Science',
    tag: 'jet-stream',
  },
  {
    title: 'Urban Heat Islands Explained',
    summary: 'Cities can be 2-5°C warmer than surrounding rural areas due to concrete and asphalt. Green roofs and trees help cool urban environments.',
    category: 'Climate',
    tag: 'urban-heat',
  },
];

const CATEGORY_COLORS = {
  Health: 'text-rose-300 bg-rose-500/15',
  Fitness: 'text-emerald-300 bg-emerald-500/15',
  Education: 'text-sky-300 bg-sky-500/15',
  Safety: 'text-amber-300 bg-amber-500/15',
  Science: 'text-violet-300 bg-violet-500/15',
  Climate: 'text-cyan-300 bg-cyan-500/15',
};

export default function WeatherNews() {
  const { language } = useSettings();
  return (
    <section>
      <SectionTitle icon={<FiGlobe />} title={t(language, 'news')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {NEWS_ITEMS.map((n, i) => (
          <GlassCard key={i} delay={i * 0.05} className="p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[n.category] || 'text-slate-300 bg-slate-500/15'}`}>
                {n.category}
              </span>
              <FiExternalLink className="text-tertiary shrink-0" size={14} />
            </div>
            <h3 className="text-sm font-semibold text-primary leading-snug">{n.title}</h3>
            <p className="text-xs text-secondary mt-1.5 leading-relaxed">{n.summary}</p>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}
