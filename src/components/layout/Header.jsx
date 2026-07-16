import { motion } from 'framer-motion';
import { FiSettings, FiMoon, FiSun, FiCloud, FiVolume2 } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { useSpeechSynthesis } from '../../hooks/useSpeech.js';
import SearchBar from '../features/SearchBar.jsx';
import ShareReport from '../features/ShareReport.jsx';

// Sticky top bar: brand, search, theme toggle, TTS summary, settings, share.
export default function Header({
  data,
  onSelectCity,
  onLocate,
  locating,
  onOpenSettings,
  targetRef,
}) {
  const { theme, toggleTheme, language } = useSettings();
  const { speak, cancel, speaking, supported: ttsSupported } = useSpeechSynthesis();

  function readSummary() {
    if (!data) return;
    if (speaking) {
      cancel();
      return;
    }
    const c = data.current;
    const w = c.weather[0];
    const text = `Weather in ${data.location?.name}. Currently ${w.description} with a temperature of ${Math.round(c.main.temp)} degrees. Feels like ${Math.round(c.main.feels_like)} degrees. Humidity is ${c.main.humidity} percent. Wind speed is ${c.wind.speed}.`;
    speak(text, `${language}-US`);
  }

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-40 glass-strong border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.div
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <FiCloud className="text-white" size={22} />
          </motion.div>
          <div className="hidden sm:block">
            <div className="text-base font-bold gradient-text leading-tight">{t(language, 'appName')}</div>
            <div className="text-[10px] text-tertiary uppercase tracking-wider">{t(language, 'tagline')}</div>
          </div>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-xl mx-auto">
          <SearchBar onSelect={onSelectCity} onLocate={onLocate} locating={locating} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {ttsSupported && data && (
            <button
              onClick={readSummary}
              className={`p-2.5 rounded-xl glass transition ${speaking ? 'text-sky-400 ring-2 ring-sky-400/40' : 'text-secondary hover:text-sky-400'}`}
              title={t(language, 'speak')}
              aria-label={t(language, 'speak')}
            >
              <FiVolume2 size={18} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl glass text-secondary hover:text-sky-400 transition"
            title={t(language, 'darkMode')}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
          {data && <ShareReport data={data} targetRef={targetRef} />}
          <button
            onClick={onOpenSettings}
            className="p-2.5 rounded-xl glass text-secondary hover:text-sky-400 transition"
            title={t(language, 'settings')}
            aria-label={t(language, 'settings')}
          >
            <FiSettings size={18} />
          </button>
        </div>
      </div>
    </motion.header>
  );
}
