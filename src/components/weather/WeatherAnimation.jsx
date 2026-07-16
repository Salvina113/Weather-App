import { motion } from 'framer-motion';
import { useMemo } from 'react';

// Canvas-free animated weather overlays rendered with Framer Motion + CSS.
// Each category produces a performant, self-contained particle effect.

export default function WeatherAnimation({ category, isDay = true }) {
  switch (category) {
    case 'rain':
      return <RainAnimation />;
    case 'snow':
      return <SnowAnimation />;
    case 'thunderstorm':
      return <ThunderAnimation />;
    case 'clear':
      return <ClearAnimation isDay={isDay} />;
    case 'clouds':
      return <CloudAnimation />;
    case 'fog':
      return <FogAnimation />;
    default:
      return null;
  }
}

function RainAnimation() {
  const drops = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.5,
        duration: 0.5 + Math.random() * 0.6,
        height: 14 + Math.random() * 22,
      })),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {drops.map((d) => (
        <motion.div
          key={d.id}
          className="absolute w-0.5 rounded-full bg-gradient-to-b from-sky-300/70 to-sky-400/20"
          style={{ left: `${d.left}%`, height: d.height, top: -20 }}
          animate={{ y: ['0vh', '110vh'] }}
          transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  );
}

function SnowAnimation() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 4 + Math.random() * 5,
        size: 3 + Math.random() * 6,
        drift: (Math.random() - 0.5) * 40,
      })),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {flakes.map((f) => (
        <motion.div
          key={f.id}
          className="absolute rounded-full bg-white/80"
          style={{ left: `${f.left}%`, width: f.size, height: f.size, top: -20 }}
          animate={{ y: ['0vh', '110vh'], x: [0, f.drift, 0] }}
          transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function ThunderAnimation() {
  const flashes = useMemo(() => Array.from({ length: 4 }, (_, i) => i), []);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <RainAnimation />
      {flashes.map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0 bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0, 0.6, 0, 0.3, 0] }}
          transition={{ duration: 6, delay: i * 1.5, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  );
}

function ClearAnimation({ isDay }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div
        className="absolute -top-10 -right-10 w-72 h-72 rounded-full blur-3xl"
        style={{
          background: isDay
            ? 'radial-gradient(circle, rgba(253,224,71,0.35), transparent 70%)'
            : 'radial-gradient(circle, rgba(148,163,184,0.25), transparent 70%)',
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.9, 0.6] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full blur-3xl"
        style={{
          background: isDay
            ? 'radial-gradient(circle, rgba(56,189,248,0.18), transparent 70%)'
            : 'radial-gradient(circle, rgba(99,102,241,0.18), transparent 70%)',
        }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

function CloudAnimation() {
  const clouds = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        id: i,
        top: 10 + Math.random() * 60,
        delay: Math.random() * 8,
        duration: 30 + Math.random() * 30,
        scale: 0.6 + Math.random() * 0.8,
        opacity: 0.15 + Math.random() * 0.2,
      })),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {clouds.map((c) => (
        <motion.div
          key={c.id}
          className="absolute"
          style={{ top: `${c.top}%`, left: '-20%' }}
          animate={{ x: ['0vw', '130vw'] }}
          transition={{ duration: c.duration, delay: c.delay, repeat: Infinity, ease: 'linear' }}
        >
          <div
            className="rounded-full bg-white blur-2xl"
            style={{ width: 240 * c.scale, height: 90 * c.scale, opacity: c.opacity }}
          />
        </motion.div>
      ))}
    </div>
  );
}

function FogAnimation() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, transparent, rgba(148,163,184,0.12), transparent)',
          }}
          animate={{ y: ['-20%', '20%', '-20%'] }}
          transition={{ duration: 12 + i * 4, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}
