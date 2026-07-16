import { useMemo, useState as useReactState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { t } from '../../services/i18n.js';
import { convertTemp, formatHour, formatDay } from '../../utils/weather.js';
import { UNITS } from '../../config/index.js';
import GlassCard from '../ui/GlassCard.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Tabbed trends panel: 24h temperature curve and 7-day precipitation bars.
export default function TrendsChart({ data }) {
  const { language, units } = useSettings();
  const fromUnits = data.apiUnits || units;
  const [view, setView] = useReactState('temp');

  const tempData = useMemo(() => {
    const hourly = (data.oneCall?.hourly || []).slice(0, 24);
    return {
      labels: hourly.map((h, i) => (i === 0 ? 'Now' : formatHour(h.dt, data.current.timezone, language))),
      datasets: [
        {
          label: `Temp (${UNITS[units].temp})`,
          data: hourly.map((h) => convertTemp(h.temp, fromUnits, units)),
          borderColor: '#38bdf8',
          backgroundColor: (ctx) => {
            const c = ctx.chart.ctx;
            const g = c.createLinearGradient(0, 0, 0, 220);
            g.addColorStop(0, 'rgba(56,189,248,0.35)');
            g.addColorStop(1, 'rgba(56,189,248,0)');
            return g;
          },
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          borderWidth: 2,
        },
        {
          label: `Feels Like (${UNITS[units].temp})`,
          data: hourly.map((h) => convertTemp(h.feels_like, fromUnits, units)),
          borderColor: '#a78bfa',
          borderDash: [4, 4],
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          borderWidth: 1.5,
        },
      ],
    };
  }, [data, language, units, fromUnits]);

  const rainData = useMemo(() => {
    const daily = (data.oneCall?.daily || []).slice(0, 7);
    return {
      labels: daily.map((d, i) => (i === 0 ? 'Today' : formatDay(d.dt, data.current.timezone, language))),
      datasets: [
        {
          label: 'Rain Probability (%)',
          data: daily.map((d) => Math.round((d.pop || 0) * 100)),
          backgroundColor: (ctx) => {
            const c = ctx.chart.ctx;
            const g = c.createLinearGradient(0, 0, 0, 200);
            g.addColorStop(0, 'rgba(56,189,248,0.9)');
            g.addColorStop(1, 'rgba(56,189,248,0.3)');
            return g;
          },
          borderRadius: 6,
          maxBarThickness: 40,
        },
      ],
    };
  }, [data, language]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 12, boxHeight: 12 },
      },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.9)',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148,163,184,0.2)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
        grid: { display: false },
      },
      y: {
        ticks: { color: '#64748b', font: { size: 10 } },
        grid: { color: 'rgba(148,163,184,0.1)' },
      },
    },
  };

  return (
    <section>
      <SectionTitle
        title={t(language, 'trends')}
        action={
          <div className="flex gap-1 glass rounded-xl p-1">
            <TabBtn active={view === 'temp'} onClick={() => setView('temp')}>Temp</TabBtn>
            <TabBtn active={view === 'rain'} onClick={() => setView('rain')}>Rain</TabBtn>
          </div>
        }
      />
      <GlassCard hover={false} className="p-4">
        <div className="h-56">
          {view === 'temp' ? <Line data={tempData} options={options} /> : <Bar data={rainData} options={options} />}
        </div>
      </GlassCard>
    </section>
  );
}

function TabBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 text-xs rounded-lg transition ${active ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white' : 'text-secondary hover:text-primary'}`}
    >
      {children}
    </button>
  );
}
