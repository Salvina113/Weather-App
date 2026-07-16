import { FiThermometer, FiNavigation, FiActivity, FiCompass } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import {
  clothingRecommendation,
  travelRecommendation,
  fitnessRecommendation,
  farmingRecommendation,
} from '../../services/aiAssistant.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// AI-generated recommendation cards: clothing, travel, fitness, farming.
export default function Recommendations({ data }) {
  const { language } = useSettings();
  const temp = Math.round(data.current.main.temp);
  const cond = data.current.weather[0].main;
  const wind = data.current.wind?.speed ?? 0;
  const humidity = data.current.main.humidity ?? 0;

  const cards = [
    {
      icon: <FiThermometer />,
      title: t(language, 'clothing'),
      text: clothingRecommendation(temp, cond, wind, humidity),
      gradient: 'from-violet-500/20 to-purple-500/10',
      accent: 'text-violet-300',
    },
    {
      icon: <FiNavigation />,
      title: t(language, 'travel'),
      text: travelRecommendation(data),
      gradient: 'from-sky-500/20 to-cyan-500/10',
      accent: 'text-sky-300',
    },
    {
      icon: <FiActivity />,
      title: t(language, 'fitness'),
      text: fitnessRecommendation(data),
      gradient: 'from-emerald-500/20 to-teal-500/10',
      accent: 'text-emerald-300',
    },
    {
      icon: <FiCompass />,
      title: t(language, 'farming'),
      text: farmingRecommendation(data),
      gradient: 'from-amber-500/20 to-orange-500/10',
      accent: 'text-amber-300',
    },
  ];

  return (
    <section>
      <SectionTitle title={t(language, 'recommendations')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((c) => (
          <GlassCard key={c.title} className={`p-4 bg-gradient-to-br ${c.gradient}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className={c.accent}>{c.icon}</span>
              <h3 className="text-sm font-semibold text-primary">{c.title}</h3>
            </div>
            <p className="text-xs text-secondary leading-relaxed">{c.text}</p>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}
