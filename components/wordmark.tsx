/** The mark is a life drawn as a line: a filled point for birth, an open one for what follows. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`display inline-flex flex-col gap-1.5 ${className}`}>
      <span className="leading-none">WorldBiograph</span>
      <svg viewBox="0 0 160 8" className="w-0 min-w-full text-gold" aria-hidden="true">
        <path d="M4 4h148" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="4" cy="4" r="3.4" fill="currentColor" />
        <circle cx="155" cy="4" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </span>
  );
}
