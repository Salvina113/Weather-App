import { motion } from 'framer-motion';
import { FiSun } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { uvInfo } from '../../utils/weather.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// UV index gauge with protective advice.
export default function UVIndex({ data }) {
  const { language } = useSettings();
  const uv = data.oneCall?.current?.uvi ?? data.oneCall?.daily?.[0]?.uvi ?? 0;
  const info = uvInfo(uv);
  const pct = Math.min(uv / 11, 1) * 100;

  return (
    <section>
      <SectionTitle title={t(language, 'uvIndex')} />
      <GlassCard hover={false} className="p-5">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: `conic-gradient(${info.color} ${pct}%, rgba(148,163,184,0.15) ${pct}%)` }}
              initial={{ rotate: -90 }}
            />
            <div className="absolute inset-2 rounded-full glass flex items-center justify-center">
              <FiSun style={{ color: info.color }} size={22} />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-primary">{Math.round(uv)}</span>
              <span className="text-sm font-medium" style={{ color: info.color }}>
                {info.label}
              </span>
            </div>
            <p className="text-xs text-secondary mt-1">{info.advice}</p>
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
