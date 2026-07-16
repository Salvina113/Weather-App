import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid,
  FiCloud,
  FiColumns,
  FiStar,
  FiAlertTriangle,
  FiMessageSquare,
  FiMoon,
  FiGlobe,
  FiMap,
  FiThermometer,
  FiX,
} from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';

const NAV = [
  { id: 'dashboard', icon: <FiGrid />, key: 'dashboard' },
  { id: 'current', icon: <FiCloud />, key: 'current' },
  { id: 'alerts', icon: <FiAlertTriangle />, key: 'alerts' },
  { id: 'assistant', icon: <FiMessageSquare />, key: 'assistant' },
  { id: 'compare', icon: <FiColumns />, key: 'compare' },
  { id: 'astronomy', icon: <FiMoon />, key: 'astronomy' },
  { id: 'radar', icon: <FiMap />, key: 'radar' },
  { id: 'recommendations', icon: <FiThermometer />, key: 'recommendations' },
  { id: 'news', icon: <FiGlobe />, key: 'news' },
];

// Mobile slide-in navigation drawer + desktop sticky sidebar.
export default function Sidebar({ active, onSelect, open, onClose }) {
  const { language } = useSettings();

  const content = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <button
          key={item.id}
          onClick={() => {
            onSelect(item.id);
            onClose?.();
          }}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
            active === item.id
              ? 'bg-gradient-to-r from-sky-500/20 to-blue-600/10 text-sky-300 ring-1 ring-sky-400/30'
              : 'text-secondary hover:text-primary hover:bg-white/5'
          }`}
        >
          <span className="text-lg">{item.icon}</span>
          <span className="capitalize">{t(language, item.key)}</span>
          {active === item.id && (
            <motion.span
              layoutId="navDot"
              className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-400"
            />
          )}
        </button>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-56 shrink-0 sticky top-20 self-start">
        <div className="glass rounded-3xl p-3">{content}</div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <motion.div
              className="absolute left-0 top-0 bottom-0 w-64 glass-strong p-4 overflow-y-auto"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-primary">Navigation</span>
                <button onClick={onClose} className="p-2 rounded-lg text-secondary hover:text-primary">
                  <FiX size={18} />
                </button>
              </div>
              {content}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
