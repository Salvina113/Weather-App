import { motion } from 'framer-motion';
import { FiWind, FiDroplet } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { aqiInfo } from '../../utils/weather.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Air Quality Index dial with pollutant breakdown.
export default function AirQuality({ data }) {
  const { language } = useSettings();
  const air = data.air;
  const entry = air?.list?.[0];
  if (!entry) return null;
  const aqi = entry.main.aqi;
  const info = aqiInfo(aqi);
  const components = entry.components;

  const pollutants = [
    { key: 'pm2_5', label: 'PM2.5', value: components.pm2_5, unit: 'µg/m³', max: 60 },
    { key: 'pm10', label: 'PM10', value: components.pm10, unit: 'µg/m³', max: 100 },
    { key: 'o3', label: 'Ozone', value: components.o3, unit: 'µg/m³', max: 180 },
    { key: 'no2', label: 'NO₂', value: components.no2, unit: 'µg/m³', max: 100 },
    { key: 'so2', label: 'SO₂', value: components.so2, unit: 'µg/m³', max: 80 },
    { key: 'co', label: 'CO', value: components.co, unit: 'µg/m³', max: 800 },
  ];

  const circumference = 2 * Math.PI * 52;
  const dash = (aqi / 5) * circumference;

  return (
    <section>
      <SectionTitle title={t(language, 'airQuality')} />
      <GlassCard hover={false} className="p-5">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative w-32 h-32 shrink-0">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="10" />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={info.color}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference - dash }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                style={{ filter: `drop-shadow(0 0 6px ${info.color}88)` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-primary">{aqi}</div>
              <div className="text-xs uppercase tracking-wide" style={{ color: info.color }}>
                {info.label}
              </div>
            </div>
          </div>
          <div className="flex-1 w-full">
            <p className="text-sm text-secondary mb-3">{info.advice}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {pollutants.map((p) => (
                <div key={p.key} className="glass rounded-xl p-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-tertiary">
                    {p.key === 'o3' ? <FiWind size={12} /> : <FiDroplet size={12} />}
                    {p.label}
                  </div>
                  <div className="text-sm font-semibold text-primary mt-0.5">
                    {Math.round(p.value)}
                    <span className="text-xs text-tertiary font-normal ml-1">{p.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
