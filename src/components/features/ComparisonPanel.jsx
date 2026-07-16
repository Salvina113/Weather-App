import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiX, FiColumns, FiSearch, FiMapPin, FiLoader } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { fetchAllWeather } from '../../services/weatherApi.js';
import { geocodeCity } from '../../services/weatherApi.js';
import { convertTemp } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { WeatherIcon } from '../weather/WeatherIcon.jsx';
import Spinner from '../ui/Spinner.jsx';

// Side-by-side comparison of up to 4 cities.
export default function ComparisonPanel({ units }) {
  const { language } = useSettings();
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);

  async function addCity(loc) {
    if (cities.some((c) => c.location.lat === loc.lat && c.location.lon === loc.lon)) return;
    if (cities.length >= 4) return;
    setLoading(true);
    try {
      const data = await fetchAllWeather(loc.lat, loc.lon, units, language);
      setCities((prev) => [...prev, { location: loc, ...data, apiUnits: units }]);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  function removeCity(idx) {
    setCities((prev) => prev.filter((_, i) => i !== idx));
  }

  const metrics = [
    { key: 'temp', label: 'Temp', get: (d) => `${convertTemp(d.current.main.temp, d.apiUnits || units, units)}${UNITS[units].temp}` },
    { key: 'feels', label: 'Feels', get: (d) => `${convertTemp(d.current.main.feels_like, d.apiUnits || units, units)}${UNITS[units].temp}` },
    { key: 'humidity', label: 'Humidity', get: (d) => `${d.current.main.humidity}%` },
    { key: 'wind', label: 'Wind', get: (d) => `${d.current.wind.speed} ${UNITS[units].speed}` },
    { key: 'pressure', label: 'Pressure', get: (d) => `${d.current.main.pressure} hPa` },
    { key: 'aqi', label: 'AQI', get: (d) => d.air?.list?.[0]?.main?.aqi ?? '-' },
  ];

  return (
    <section>
      <SectionTitle icon={<FiColumns />} title={t(language, 'compare')} />
      <GlassCard hover={false} className="p-4 sm:p-5">
        {cities.length < 4 && (
          <div className="mb-4">
            <CitySearchInline onSelect={addCity} loading={loading} placeholder={t(language, 'addCity')} />
          </div>
        )}
        {loading && cities.length === 0 && <Spinner label={t(language, 'loading')} />}

        {cities.length > 0 ? (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left text-xs uppercase text-tertiary p-2 w-24">Metric</th>
                  {cities.map((c, i) => (
                    <th key={i} className="p-2 min-w-[120px]">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-primary font-semibold text-xs truncate">{c.location.name}</span>
                        <button onClick={() => removeCity(i)} className="text-tertiary hover:text-rose-400">
                          <FiX size={14} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 text-tertiary text-xs">Condition</td>
                  {cities.map((c, i) => {
                    const w = c.current.weather[0];
                    return (
                      <td key={i} className="p-2 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <WeatherIcon id={w.id} icon={w.icon} size={32} day className="text-sky-300" />
                          <span className="text-xs text-secondary capitalize truncate max-w-[100px]">{w.description}</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
                {metrics.map((m) => (
                  <tr key={m.key} className="border-t border-white/5">
                    <td className="p-2 text-tertiary text-xs">{m.label}</td>
                    {cities.map((c, i) => (
                      <td key={i} className="p-2 text-center text-primary font-medium">
                        {m.get(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          !loading && <p className="text-sm text-tertiary text-center py-4">Add cities above to compare their weather side by side.</p>
        )}
      </GlassCard>
    </section>
  );
}

function CitySearchInline({ onSelect, loading, placeholder }) {
  const { language } = useSettings();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function runSearch(q) {
    if (!q || q.trim().length < 2) {
      setResults([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await geocodeCity(q.trim());
        setResults(res);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
  }

  function handleSelect(item) {
    onSelect({ lat: item.lat, lon: item.lon, name: item.name, country: item.country });
    setQuery('');
    setResults([]);
    setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative">
      <div className="glass rounded-xl flex items-center gap-2 px-3 py-2">
        <FiSearch className="text-secondary" size={16} />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); runSearch(e.target.value); }}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-primary placeholder:text-tertiary text-sm"
        />
        {(searching || loading) && <FiLoader className="animate-spin text-sky-400" size={14} />}
        <FiPlus className="text-sky-400" size={16} />
      </div>
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-30 top-full mt-2 w-full glass-strong rounded-xl shadow-2xl overflow-hidden"
          >
            {results.map((r, i) => (
              <button
                key={`${r.lat}-${r.lon}-${i}`}
                onClick={() => handleSelect(r)}
                className="w-full text-left px-3 py-2 hover:bg-white/10 transition flex items-center gap-2 text-sm"
              >
                <FiMapPin className="text-sky-400 shrink-0" size={14} />
                <span className="text-primary">{r.name}</span>
                <span className="text-tertiary text-xs">{r.country}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
