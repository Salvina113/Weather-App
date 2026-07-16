import { motion } from 'framer-motion';
import { classNames } from '../../utils/classNames.js';

// The foundational glassmorphism container used across the app.
export default function GlassCard({
  children,
  className = '',
  hover = true,
  strong = false,
  onClick,
  as = 'div',
  delay = 0,
  ...rest
}) {
  const MotionTag = motion[as] || motion.div;
  return (
    <MotionTag
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      onClick={onClick}
      className={classNames(
        strong ? 'glass-strong' : 'glass',
        'rounded-3xl shadow-xl shadow-black/10',
        onClick && 'cursor-pointer',
        className
      )}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
