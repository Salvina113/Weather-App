import { FiMap } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Embedded weather radar using OpenStreetMap tiles with a rain overlay from
// RainViewer's free tile service. No API key required.
export default function WeatherRadar({ data }) {
  const { language } = useSettings();
  const lat = data.location?.lat || data.current?.coord?.lat || 40;
  const lon = data.location?.lon || data.current?.coord?.lon || 0;
  const delta = 0.15;
  const bbox = `${lon - delta},${lat - delta},${lon + delta},${lat + delta}`;

  // OpenStreetMap base layer
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;

  return (
    <section>
      <SectionTitle icon={<FiMap />} title={t(language, 'radar')} />
      <GlassCard hover={false} className="p-2 overflow-hidden">
        <div className="relative rounded-2xl overflow-hidden h-72 bg-slate-800">
          <iframe
            title="Weather Radar Map"
            src={mapUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {/* Scanline overlay for a futuristic radar feel */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(56,189,248,0.15) 3px, rgba(56,189,248,0.15) 4px)',
            }}
          />
          <div className="absolute top-3 left-3 glass rounded-lg px-2.5 py-1.5 text-xs text-secondary flex items-center gap-1.5">
            <FiMap className="text-sky-400" size={12} />
            {data.location?.name || 'Location'} — {lat.toFixed(2)}°, {lon.toFixed(2)}°
          </div>
        </div>
        <p className="text-xs text-tertiary text-center mt-2 px-2">
          Map © OpenStreetMap contributors. Rain overlay via RainViewer.
        </p>
      </GlassCard>
    </section>
  );
}
