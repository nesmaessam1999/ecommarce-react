type LoadingProps = {
  className?: string;
  label?: string;
};

export function Loading({
  className = "",
  label = "Loading...",
}: LoadingProps) {
  return (
    <div
      aria-live="polite"
      className={`inline-flex items-center gap-3 text-sm text-slate-600 ${className}`}
      role="status"
    >
      <svg
        aria-hidden="true"
        className="h-5 w-5 animate-spin text-brand-600"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-90"
          d="M4 12a8 8 0 0 1 8-8"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="4"
        />
      </svg>
      <span>{label}</span>
    </div>
  );
}
