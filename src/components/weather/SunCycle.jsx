import { motion } from 'framer-motion';
import { FiSunrise, FiSunset } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { formatTime, sunProgress } from '../../utils/weather.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Animated sun arc showing the day's progress between sunrise and sunset.
export default function SunCycle({ data }) {
  const { language } = useSettings();
  const cur = data.current;
  const sunrise = cur.sys?.sunrise;
  const sunset = cur.sys?.sunset;
  const now = Date.now() / 1000;
  const progress = sunProgress(now, sunrise, sunset);
  const isDay = now >= sunrise && now < sunset;

  // Arc geometry
  const angle = Math.PI * progress; // 0..PI
  const cx = 50;
  const cy = 52;
  const r = 42;
  const sunX = cx - r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);

  return (
    <section>
      <SectionTitle title={`${t(language, 'sunrise')} & ${t(language, 'sunset')}`} />
      <GlassCard hover={false} className="p-5">
        <div className="relative">
          <svg viewBox="0 0 100 60" className="w-full h-28">
            <defs>
              <linearGradient id="sunArc" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#f59e0b" />
                <stop offset="0.5" stopColor="#fbbf24" />
                <stop offset="1" stopColor="#f97316" />
              </linearGradient>
            </defs>
            {/* ground line */}
            <line x1="4" y1="52" x2="96" y2="52" stroke="rgba(148,163,184,0.3)" strokeWidth="0.5" strokeDasharray="2 2" />
            {/* arc path */}
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
              fill="none"
              stroke="url(#sunArc)"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* progress arc */}
            {isDay && progress > 0 && (
              <path
                d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sunX} ${sunY}`}
                fill="none"
                stroke="url(#sunArc)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            {/* sun marker */}
            {isDay ? (
              <motion.circle
                cx={sunX}
                cy={sunY}
                r="3.5"
                fill="#fbbf24"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ filter: 'drop-shadow(0 0 4px rgba(251,191,36,0.8))' }}
              />
            ) : (
              <circle cx={cx} cy={20} r="3" fill="#94a3b8" opacity="0.6" />
            )}
          </svg>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <FiSunrise className="text-amber-400" size={20} />
            <div>
              <div className="text-xs text-tertiary uppercase">{t(language, 'sunrise')}</div>
              <div className="text-sm font-semibold text-primary">{formatTime(sunrise, cur.timezone, language)}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-xs text-tertiary uppercase">{t(language, 'sunset')}</div>
              <div className="text-sm font-semibold text-primary">{formatTime(sunset, cur.timezone, language)}</div>
            </div>
            <FiSunset className="text-orange-400" size={20} />
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
