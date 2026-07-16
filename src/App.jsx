import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiMenu, FiCloudRain, FiAlertCircle } from 'react-icons/fi';

import { SettingsProvider, useSettings } from './context/SettingsContext.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { useGeolocation } from './hooks/useGeolocation.js';
import { fetchAllWeather, reverseGeocode } from './services/weatherApi.js';
import { HAS_API_KEY } from './config/index.js';
import { t } from './services/i18n.js';
import { categoryFromId } from './utils/weather.js';

import Header from './components/layout/Header.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Spinner from './components/ui/Spinner.jsx';
import ErrorState from './components/ui/ErrorState.jsx';
import DynamicBackground from './components/weather/DynamicBackground.jsx';
import WeatherAnimation from './components/weather/WeatherAnimation.jsx';
import CurrentWeather from './components/weather/CurrentWeather.jsx';
import WeatherDetails from './components/weather/WeatherDetails.jsx';
import SunCycle from './components/weather/SunCycle.jsx';
import AirQuality from './components/weather/AirQuality.jsx';
import UVIndex from './components/weather/UVIndex.jsx';
import HourlyForecast from './components/weather/HourlyForecast.jsx';
import DailyForecast from './components/weather/DailyForecast.jsx';
import TrendsChart from './components/weather/TrendsChart.jsx';
import FavoritesPanel from './components/features/FavoritesPanel.jsx';
import ComparisonPanel from './components/features/ComparisonPanel.jsx';
import AIAssistant from './components/features/AIAssistant.jsx';
import WeatherAlerts from './components/features/WeatherAlerts.jsx';
import Recommendations from './components/features/Recommendations.jsx';
import AstronomyPanel from './components/features/AstronomyPanel.jsx';
import PollenPanel from './components/features/PollenPanel.jsx';
import WeatherNews from './components/features/WeatherNews.jsx';
import WeatherRadar from './components/features/WeatherRadar.jsx';
import SettingsPanel from './components/features/SettingsPanel.jsx';

function WeatherApp() {
  const { language, units, theme } = useSettings();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [favorites, setFavorites] = useLocalStorage('aether:favorites', []);
  const [recents, setRecents] = useLocalStorage('aether:recents', []);
  const [notifications, setNotifications] = useLocalStorage('aether:notifications', true);
  const reportRef = useRef(null);
  const { request: requestGeo, loading: locating } = useGeolocation();

  const loadWeather = useCallback(
    async (loc) => {
      if (!loc) return;
      setLoading(true);
      setError(null);
      try {
        const result = await fetchAllWeather(loc.lat, loc.lon, units, language);
        setData({ ...result, location: loc, apiUnits: units });
        setLocation(loc);
        // add to recents (dedup by lat+lon)
        setRecents((prev) => {
          const filtered = prev.filter((r) => !(Math.abs(r.lat - loc.lat) < 0.01 && Math.abs(r.lon - loc.lon) < 0.01));
          return [{ name: loc.name, lat: loc.lat, lon: loc.lon, country: loc.country }, ...filtered].slice(0, 10);
        });
      } catch (e) {
        setError(e.message || 'Could not load weather data.');
      } finally {
        setLoading(false);
      }
    },
    [units, language, setRecents]
  );

  // Initial load — try geolocation, fall back to a default city
  useEffect(() => {
    (async () => {
      try {
        const coords = await requestGeo();
        const geo = await reverseGeocode(coords.lat, coords.lon);
        const loc = {
          lat: coords.lat,
          lon: coords.lon,
          name: geo[0]?.name || 'My Location',
          country: geo[0]?.country || '',
        };
        loadWeather(loc);
      } catch {
        // Geolocation denied or unavailable — load a default city
        loadWeather({ lat: 51.51, lon: -0.13, name: 'London', country: 'GB' });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload when units or language change and we have a location
  useEffect(() => {
    if (location) loadWeather(location);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units, language]);

  const handleSelectCity = useCallback(
    (loc) => {
      loadWeather(loc);
      setSidebarOpen(false);
    },
    [loadWeather]
  );

  const handleLocate = useCallback(async () => {
    try {
      const coords = await requestGeo();
      const geo = await reverseGeocode(coords.lat, coords.lon);
      handleSelectCity({
        lat: coords.lat,
        lon: coords.lon,
        name: geo[0]?.name || 'My Location',
        country: geo[0]?.country || '',
      });
    } catch (e) {
      setError(e.message);
      setTimeout(() => setError(null), 4000);
    }
  }, [requestGeo, handleSelectCity]);

  const isFavorite = location
    ? favorites.some((f) => Math.abs(f.lat - location.lat) < 0.01 && Math.abs(f.lon - location.lon) < 0.01)
    : false;

  const toggleFavorite = useCallback(() => {
    if (!location) return;
    setFavorites((prev) => {
      const exists = prev.some((f) => Math.abs(f.lat - location.lat) < 0.01 && Math.abs(f.lon - location.lon) < 0.01);
      if (exists) return prev.filter((f) => !(Math.abs(f.lat - location.lat) < 0.01 && Math.abs(f.lon - location.lon) < 0.01));
      return [...prev, { name: location.name, lat: location.lat, lon: location.lon, country: location.country }];
    });
  }, [location, setFavorites]);

  const removeFavorite = useCallback(
    (f) => setFavorites((prev) => prev.filter((x) => !(x.lat === f.lat && x.lon === f.lon))),
    [setFavorites]
  );

  const category = data ? data.current.weather[0].id : null;

  return (
    <div className="min-h-screen text-primary">
      <DynamicBackground
        weatherId={category}
        sunrise={data?.current?.sys?.sunrise}
        sunset={data?.current?.sys?.sunset}
        theme={theme}
      />
      {data && <WeatherAnimation category={categoryFromId(category)} isDay={true} />}

      <Header
        data={data}
        onSelectCity={handleSelectCity}
        onLocate={handleLocate}
        locating={locating}
        onOpenSettings={() => setSettingsOpen(true)}
        targetRef={reportRef}
      />

      {/* API key banner */}
      {!HAS_API_KEY && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-3">
          <div className="glass rounded-2xl px-4 py-2.5 flex items-center gap-2 text-xs text-secondary">
            <FiAlertCircle className="text-amber-400 shrink-0" />
            <span>
              Running in demo mode with simulated data. Add{' '}
              <code className="text-sky-300 bg-white/10 px-1.5 py-0.5 rounded">VITE_OWM_API_KEY</code>{' '}
              to <code className="text-sky-300 bg-white/10 px-1.5 py-0.5 rounded">.env</code> for live weather.
            </span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex gap-6">
        <Sidebar
          active={activeSection}
          onSelect={(id) => {
            setActiveSection(id);
            const el = document.getElementById(`section-${id}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0">
          {/* Mobile nav toggle */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden mb-3 glass rounded-xl px-3 py-2 text-sm text-secondary flex items-center gap-2"
          >
            <FiMenu /> Sections
          </button>

          {loading && <Spinner size={48} label={t(language, 'loading')} />}
          {error && !loading && <ErrorState message={error} onRetry={() => location && loadWeather(location)} />}

          {data && !loading && (
            <div ref={reportRef} className="flex flex-col gap-6">
              {/* Dashboard / Current section */}
              <section id="section-dashboard">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <CurrentWeather
                      data={data}
                      isFavorite={isFavorite}
                      onToggleFavorite={toggleFavorite}
                    />
                  </div>
                  <div id="section-current" className="flex flex-col gap-4">
                    <UVIndex data={data} />
                    <SunCycle data={data} />
                  </div>
                </div>

                <div className="mt-4">
                  <WeatherDetails data={data} />
                </div>

                <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <HourlyForecast data={data} />
                  <AirQuality data={data} />
                </div>

                <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <DailyForecast data={data} />
                  <TrendsChart data={data} />
                </div>
              </section>

              {/* Favorites + recents */}
              <section>
                <FavoritesPanel
                  favorites={favorites}
                  recents={recents}
                  onSelect={handleSelectCity}
                  onRemoveFavorite={removeFavorite}
                  onClearRecent={() => setRecents([])}
                />
              </section>

              {/* Alerts */}
              <section id="section-alerts">
                <WeatherAlerts data={data} />
              </section>

              {/* AI Assistant */}
              <section id="section-assistant" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AIAssistant data={data} />
                <div className="flex flex-col gap-4">
                  <Recommendations data={data} />
                </div>
              </section>

              {/* Comparison */}
              <section id="section-compare">
                <ComparisonPanel units={units} />
              </section>

              {/* Astronomy + Pollen */}
              <section id="section-astronomy" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AstronomyPanel data={data} />
                <PollenPanel data={data} />
              </section>

              {/* Radar */}
              <section id="section-radar">
                <WeatherRadar data={data} />
              </section>

              {/* News */}
              <section id="section-news">
                <WeatherNews />
              </section>

              <footer className="text-center py-6 text-xs text-tertiary">
                <p>Aether Weather — AI-Powered Forecast</p>
                <p className="mt-1">Built with React 19, Vite, Tailwind CSS, Chart.js &amp; Framer Motion</p>
              </footer>
            </div>
          )}
        </main>
      </div>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        notifications={notifications}
        onToggleNotifications={() => setNotifications((n) => !n)}
      />

      {/* Floating severe-weather alert toast */}
      <AnimatePresence>
        {data?.oneCall?.alerts?.length > 0 && notifications && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className="fixed bottom-4 right-4 z-50 glass-strong rounded-2xl p-4 max-w-xs shadow-2xl border-l-4 border-rose-500"
          >
            <div className="flex items-center gap-2 text-rose-300 font-semibold text-sm">
              <FiCloudRain /> {data.oneCall.alerts[0].event}
            </div>
            <p className="text-xs text-secondary mt-1 line-clamp-2">{data.oneCall.alerts[0].description}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <WeatherApp />
    </SettingsProvider>
  );
}
