import { motion } from 'framer-motion';
import { FiMoon } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { moonPhase, moonPhaseEmoji, nextFullMoon, starVisibility } from '../../services/astronomy.js';
import { isDayTime } from '../../utils/weather.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Moon phase visual, illumination %, next full moon, and star visibility.
export default function AstronomyPanel({ data }) {
  const { language } = useSettings();
  const phase = moonPhase(new Date());
  const nextFull = nextFullMoon(new Date());
  const isNight = !isDayTime(Date.now() / 1000, data.current.sys?.sunrise, data.current.sys?.sunset);
  const stars = starVisibility(data.current.clouds?.all ?? 0, data.current.main.humidity, isNight);
  const illumination = Math.round(phase.illumination * 100);

  return (
    <section>
      <SectionTitle icon={<FiMoon />} title={t(language, 'astronomy')} />
      <GlassCard hover={false} className="p-5">
        <div className="flex items-center gap-5">
          {/* Moon visual */}
          <motion.div
            className="relative w-24 h-24 rounded-full bg-gradient-to-br from-slate-200 to-slate-400 shrink-0 overflow-hidden shadow-lg"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ boxShadow: '0 0 30px rgba(148,163,184,0.3)' }}
          >
            {/* shadow overlay to simulate phase */}
            <div
              className="absolute inset-0 bg-slate-900"
              style={{
                clipPath: phase.fraction < 0.5
                  ? `ellipse(${50 - phase.fraction * 100}% 50% at ${50 + phase.fraction * 100}% 50%)`
                  : `ellipse(${(phase.fraction - 0.5) * 100}% 50% at ${50 - (1 - phase.fraction) * 100}% 50%)`,
                opacity: 0.85,
              }}
            />
            {/* craters */}
            <div className="absolute top-3 left-4 w-2 h-2 rounded-full bg-slate-400/40" />
            <div className="absolute top-8 right-5 w-3 h-3 rounded-full bg-slate-400/30" />
            <div className="absolute bottom-4 left-6 w-1.5 h-1.5 rounded-full bg-slate-400/40" />
          </motion.div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{moonPhaseEmoji(phase.name)}</span>
              <span className="text-base font-semibold text-primary">{phase.name}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <div className="text-xs text-tertiary uppercase">Illumination</div>
                <div className="text-lg font-semibold text-primary">{illumination}%</div>
              </div>
              <div>
                <div className="text-xs text-tertiary uppercase">Star Visibility</div>
                <div className="text-lg font-semibold text-primary">{stars}%</div>
              </div>
              {nextFull && (
                <div className="col-span-2">
                  <div className="text-xs text-tertiary uppercase">Next Full Moon</div>
                  <div className="text-sm font-medium text-secondary">
                    {nextFull.toLocaleDateString(language, { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
