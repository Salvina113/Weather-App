import { FiSettings, FiMoon, FiSun, FiGlobe, FiThermometer, FiBell } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { UNITS, LANGUAGES } from '../../config/index.js';
import Toggle from '../ui/Toggle.jsx';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';

// Settings modal: theme toggle, temperature unit, language.
export default function SettingsPanel({ open, onClose, notifications, onToggleNotifications }) {
  const { theme, toggleTheme, units, setUnits, language, setLanguage } = useSettings();

  return (
    <Modal open={open} onClose={onClose} title={t(language, 'settings')} maxWidth="max-w-md">
      <div className="flex flex-col gap-6">
        {/* Theme */}
        <SettingRow icon={theme === 'dark' ? <FiMoon /> : <FiSun />} label={t(language, 'darkMode')}>
          <Toggle checked={theme === 'dark'} onChange={toggleTheme} />
        </SettingRow>

        {/* Notifications */}
        <SettingRow icon={<FiBell />} label="Severe Weather Notifications">
          <Toggle checked={notifications} onChange={onToggleNotifications} />
        </SettingRow>

        {/* Units */}
        <div>
          <SettingRow icon={<FiThermometer />} label={t(language, 'units')}>
            <div className="flex gap-1 glass rounded-xl p-1">
              {Object.keys(UNITS).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnits(u)}
                  className={`px-3 py-1 text-xs rounded-lg transition ${units === u ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white' : 'text-secondary hover:text-primary'}`}
                >
                  {UNITS[u].temp}
                </button>
              ))}
            </div>
          </SettingRow>
          <p className="text-xs text-tertiary mt-1 ml-8">{UNITS[units].label}</p>
        </div>

        {/* Language */}
        <div>
          <SettingRow icon={<FiGlobe />} label={t(language, 'language')}>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="glass rounded-xl px-3 py-1.5 text-sm text-primary outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-800 text-white">
                  {l.flag} {l.label}
                </option>
              ))}
            </select>
          </SettingRow>
        </div>

        <div className="pt-2 border-t border-white/10">
          <p className="text-xs text-tertiary text-center">
            Aether Weather v1.0 — Built with React, Vite &amp; Tailwind CSS
          </p>
        </div>
      </div>
    </Modal>
  );
}

function SettingRow({ icon, label, children }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-lg text-sky-400">{icon}</span>
        <span className="text-sm text-primary font-medium">{label}</span>
      </div>
      {children}
    </div>
  );
}
