import { classNames } from '../../utils/classNames.js';

// Small labelled stat tile used inside weather detail grids.
export default function StatTile({ icon, label, value, sub, accent = 'text-sky-400' }) {
  return (
    <div className="glass rounded-2xl p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2 text-secondary">
        <span className={classNames('text-lg', accent)}>{icon}</span>
        <span className="text-xs uppercase tracking-wide">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-primary">{value}</div>
      {sub && <div className="text-xs text-tertiary">{sub}</div>}
    </div>
  );
}
