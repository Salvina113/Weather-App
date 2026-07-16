import { motion } from 'framer-motion';

export default function Spinner({ size = 40, label = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <motion.div
        style={{ width: size, height: size }}
        className="rounded-full border-3 border-white/10 border-t-sky-400"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      />
      {label && <p className="text-sm text-secondary">{label}</p>}
    </div>
  );
}
