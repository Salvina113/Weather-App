import { classNames } from '../../utils/classNames.js';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-400 hover:to-blue-500 shadow-lg shadow-blue-500/25',
  secondary:
    'glass text-primary hover:bg-white/10',
  ghost: 'text-secondary hover:text-primary hover:bg-white/5',
  danger:
    'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:from-rose-400 hover:to-red-500 shadow-lg shadow-rose-500/25',
  accent:
    'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-900 hover:from-cyan-300 hover:to-sky-400 shadow-lg shadow-cyan-500/25',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
  icon: 'p-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...rest
}) {
  return (
    <button
      disabled={disabled}
      className={classNames(
        'inline-flex items-center justify-center gap-2 font-medium rounded-2xl transition-all duration-200 select-none',
        VARIANTS[variant],
        SIZES[size],
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
