import { classNames } from '../../utils/classNames.js';

export default function Toggle({ checked, onChange, label, className = '' }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={classNames(
        'inline-flex items-center gap-3 select-none',
        className
      )}
    >
      <span
        className={classNames(
          'relative w-12 h-6 rounded-full transition-colors duration-300',
          checked ? 'bg-gradient-to-r from-sky-500 to-blue-600' : 'bg-slate-600/60'
        )}
      >
        <span
          className={classNames(
            'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-300',
            checked && 'translate-x-6'
          )}
        />
      </span>
      {label && <span className="text-sm text-secondary">{label}</span>}
    </button>
  );
}
