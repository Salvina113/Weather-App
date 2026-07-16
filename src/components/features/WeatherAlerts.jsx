import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertTriangle, FiX, FiZap } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { stormPrediction } from '../../services/aiAssistant.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Active weather alerts plus a storm/flood/cyclone risk summary.
export default function WeatherAlerts({ data }) {
  const { language } = useSettings();
  const alerts = data.oneCall?.alerts || [];
  const storm = stormPrediction(data);

  const riskColors = {
    low: 'text-emerald-400 bg-emerald-400/10',
    moderate: 'text-amber-400 bg-amber-400/10',
    high: 'text-rose-400 bg-rose-400/10',
    unknown: 'text-slate-400 bg-slate-400/10',
  };

  return (
    <section>
      <SectionTitle icon={<FiAlertTriangle />} title={t(language, 'alerts')} />
      <div className="flex flex-col gap-3">
        {/* Storm prediction card */}
        <GlassCard hover={false} className="p-4">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${riskColors[storm.risk]}`}>
              <FiZap size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary capitalize">Storm Risk: {storm.risk}</span>
              </div>
              <p className="text-xs text-secondary mt-1">{storm.detail}</p>
            </div>
          </div>
        </GlassCard>

        {/* Live alerts */}
        <AnimatePresence>
          {alerts.length > 0 ? (
            alerts.map((a, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                className="glass rounded-2xl p-4 border-l-4 border-rose-500"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FiAlertTriangle className="text-rose-400 shrink-0" size={18} />
                    <h3 className="text-sm font-semibold text-primary">{a.event}</h3>
                  </div>
                  <div className="flex gap-1">
                    {a.tags?.map((tag) => (
                      <span key={tag} className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-secondary mt-2 leading-relaxed">{a.description}</p>
                <p className="text-[10px] text-tertiary mt-2">Source: {a.sender_name}</p>
              </motion.div>
            ))
          ) : (
            <GlassCard hover={false} className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                <FiAlertTriangle className="text-emerald-400" size={18} />
              </div>
              <p className="text-sm text-secondary">{t(language, 'noAlerts')}</p>
            </GlassCard>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
