// Shared section header with a gradient accent and optional icon.
export default function SectionTitle({ icon, title, action }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2.5">
        {icon && <span className="text-xl text-sky-400">{icon}</span>}
        <h2 className="text-base sm:text-lg font-semibold text-primary tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  );
}
