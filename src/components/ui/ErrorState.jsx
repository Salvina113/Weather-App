import { FiAlertTriangle } from 'react-icons/fi';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="glass rounded-3xl p-8 flex flex-col items-center text-center gap-3">
      <div className="w-14 h-14 rounded-2xl bg-rose-500/20 flex items-center justify-center">
        <FiAlertTriangle className="text-rose-400" size={28} />
      </div>
      <p className="text-primary font-medium">{message || 'Something went wrong.'}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-medium hover:opacity-90 transition"
        >
          Try again
        </button>
      )}
    </div>
  );
}
