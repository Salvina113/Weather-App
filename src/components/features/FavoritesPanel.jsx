import { motion, AnimatePresence } from 'framer-motion';
import { FiStar, FiX, FiMapPin } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

// Favorites and recent searches combined into one collapsible panel.
export default function FavoritesPanel({ favorites, recents, onSelect, onRemoveFavorite, onClearRecent }) {
  const { language } = useSettings();

  return (
    <div className="flex flex-col gap-4">
      <section>
        <SectionTitle
          icon={<FiStar />}
          title={t(language, 'favorites')}
          action={
            favorites.length > 0 ? null : null
          }
        />
        {favorites.length === 0 ? (
          <GlassCard hover={false} className="p-4 text-center text-sm text-tertiary">
            {t(language, 'noFavorites')}
          </GlassCard>
        ) : (
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {favorites.map((f) => (
                <motion.div
                  key={`${f.lat}-${f.lon}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass rounded-2xl px-3 py-2 flex items-center gap-2 group"
                >
                  <button onClick={() => onSelect(f)} className="flex items-center gap-1.5 text-sm text-primary hover:text-sky-400 transition">
                    <FiMapPin size={14} className="text-sky-400" />
                    {f.name}
                  </button>
                  <button
                    onClick={() => onRemoveFavorite(f)}
                    className="text-tertiary hover:text-rose-400 transition opacity-0 group-hover:opacity-100"
                    aria-label={t(language, 'remove')}
                  >
                    <FiX size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      <section>
        <SectionTitle
          title={t(language, 'recent')}
          action={
            recents.length > 0 ? (
              <button onClick={onClearRecent} className="text-xs text-tertiary hover:text-primary transition">
                {t(language, 'clear')}
              </button>
            ) : null
          }
        />
        {recents.length === 0 ? (
          <GlassCard hover={false} className="p-4 text-center text-sm text-tertiary">
            {t(language, 'noRecent')}
          </GlassCard>
        ) : (
          <div className="flex flex-wrap gap-2">
            {recents.slice(0, 8).map((r, i) => (
              <button
                key={`${r.lat}-${r.lon}-${i}`}
                onClick={() => onSelect(r)}
                className="glass rounded-xl px-3 py-1.5 text-xs text-secondary hover:text-primary hover:bg-white/10 transition flex items-center gap-1.5"
              >
                <FiMapPin size={12} className="text-sky-400" />
                {r.name}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
