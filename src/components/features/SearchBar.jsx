import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMic, FiMapPin, FiX, FiLoader } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { geocodeCity } from '../../services/weatherApi.js';
import { useSpeechRecognition } from '../../hooks/useSpeech.js';

// Search bar with autocomplete, geolocation trigger, and voice search.
export default function SearchBar({ onSelect, onLocate, locating }) {
  const { language } = useSettings();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const debounceRef = useRef(null);
  const boxRef = useRef(null);

  const { listening, supported: voiceSupported, start, stop } = useSpeechRecognition({
    onResult: (text) => {
      setQuery(text);
      setVoiceActive(false);
      runSearch(text);
    },
  });

  useEffect(() => {
    if (listening) setVoiceActive(true);
  }, [listening]);

  function runSearch(q) {
    if (!q || q.trim().length < 2) {
      setResults([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await geocodeCity(q.trim());
        setResults(res);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }

  function handleSelect(item) {
    onSelect({ lat: item.lat, lon: item.lon, name: item.name, country: item.country });
    setQuery(`${item.name}, ${item.country}`);
    setOpen(false);
    setResults([]);
  }

  useEffect(() => {
    function onClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="glass rounded-2xl flex items-center gap-2 px-4 py-2.5 focus-within:ring-2 focus-within:ring-sky-400/40 transition">
        <FiSearch className="text-secondary shrink-0" size={18} />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            runSearch(e.target.value);
          }}
          onFocus={() => results.length && setOpen(true)}
          placeholder={t(language, 'search')}
          className="flex-1 bg-transparent outline-none text-primary placeholder:text-tertiary text-sm"
        />
        {query && (
          <button onClick={() => { setQuery(''); setResults([]); }} className="text-tertiary hover:text-primary">
            <FiX size={16} />
          </button>
        )}
        {voiceSupported && (
          <button
            onClick={() => (voiceActive ? stop() : start())}
            className={`p-1.5 rounded-lg transition ${voiceActive ? 'bg-rose-500/20 text-rose-400' : 'text-secondary hover:text-sky-400'}`}
            title={t(language, 'voiceSearch')}
            aria-label={t(language, 'voiceSearch')}
          >
            <FiMic size={16} />
          </button>
        )}
        <button
          onClick={onLocate}
          className="p-1.5 rounded-lg text-secondary hover:text-sky-400 transition"
          title={t(language, 'detect')}
          aria-label={t(language, 'detect')}
        >
          {locating ? <FiLoader className="animate-spin" size={16} /> : <FiMapPin size={16} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (results.length > 0 || loading) && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-30 top-full mt-2 w-full glass-strong rounded-2xl shadow-2xl overflow-hidden"
          >
            {loading && <div className="px-4 py-3 text-sm text-secondary flex items-center gap-2"><FiLoader className="animate-spin" /> Searching…</div>}
            {!loading &&
              results.map((r, i) => (
                <button
                  key={`${r.lat}-${r.lon}-${i}`}
                  onClick={() => handleSelect(r)}
                  className="w-full text-left px-4 py-2.5 hover:bg-white/10 transition flex items-center gap-2 text-sm"
                >
                  <FiMapPin className="text-sky-400 shrink-0" size={14} />
                  <span className="text-primary">{r.name}</span>
                  <span className="text-tertiary text-xs">{r.country}{r.state ? `, ${r.state}` : ''}</span>
                </button>
              ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
