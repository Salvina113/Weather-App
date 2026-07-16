import { useMemo } from 'react';
import { categoryFromId, isDayTime } from '../../utils/weather.js';

// Full-viewport dynamic gradient background that shifts with the weather
// category, time of day, and theme. Sits behind everything (z -10).

const GRADIENTS = {
  dark: {
    clear_day: 'from-sky-900 via-blue-900 to-indigo-950',
    clear_night: 'from-slate-950 via-indigo-950 to-slate-900',
    rain: 'from-slate-800 via-blue-900 to-slate-950',
    snow: 'from-slate-700 via-blue-800 to-slate-900',
    thunderstorm: 'from-slate-900 via-indigo-950 to-black',
    clouds: 'from-slate-700 via-slate-800 to-slate-950',
    fog: 'from-slate-700 via-slate-800 to-slate-900',
  },
  light: {
    clear_day: 'from-sky-300 via-blue-300 to-cyan-200',
    clear_night: 'from-indigo-300 via-blue-400 to-slate-300',
    rain: 'from-slate-400 via-blue-400 to-slate-500',
    snow: 'from-sky-200 via-blue-200 to-slate-300',
    thunderstorm: 'from-slate-500 via-indigo-500 to-slate-600',
    clouds: 'from-slate-400 via-slate-400 to-slate-500',
    fog: 'from-slate-300 via-slate-400 to-slate-500',
  },
};

export default function DynamicBackground({ weatherId, sunrise, sunset, theme }) {
  const category = categoryFromId(weatherId);
  const isDay = isDayTime(Date.now() / 1000, sunrise, sunset);

  const gradient = useMemo(() => {
    const palette = GRADIENTS[theme] || GRADIENTS.dark;
    if (category === 'clear') return palette[isDay ? 'clear_day' : 'clear_night'];
    return palette[category] || palette.clear_day;
  }, [category, isDay, theme]);

  return (
    <div className="fixed inset-0 -z-10 transition-all duration-1000">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} />
      {/* decorative orbs */}
      <div className="absolute top-[-10%] left-[10%] w-[40rem] h-[40rem] rounded-full bg-sky-500/10 blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-[-15%] right-[5%] w-[35rem] h-[35rem] rounded-full bg-indigo-500/10 blur-3xl animate-pulse-slow" />
      <div className="absolute top-[40%] right-[30%] w-[25rem] h-[25rem] rounded-full bg-cyan-400/8 blur-3xl animate-pulse-slow" />
      {/* subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
    </div>
  );
}
