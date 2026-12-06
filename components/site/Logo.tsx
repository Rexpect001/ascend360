/**
 * Interim wordmark for The AJ Foundation. Replace with the final logo files
 * (SVG preferred) when available — see CONTENT-NEEDED.md.
 */
export default function Logo({ onDark = false, className = "", tagline = onDark }: { onDark?: boolean; className?: string; tagline?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
        <rect width="40" height="40" rx="10" fill={onDark ? "#FFFFFF" : "#173C8C"} />
        <path d="M8 29a12 12 0 0 1 24 0" fill="none" stroke="#F5A524" strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="29" r="4" fill="#F5A524" />
        <path d="M20 9v5M11 12.5l2.6 3.6M29 12.5l-2.6 3.6" stroke={onDark ? "#173C8C" : "#FFFFFF"} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={`block whitespace-nowrap font-display text-[1.05rem] sm:text-[1.15rem] font-semibold tracking-tight ${onDark ? "text-white" : "text-ink"}`}>
          The AJ Foundation
        </span>
        {tagline && <span className={`block text-[0.65rem] font-semibold uppercase tracking-[0.14em] mt-1 ${onDark ? "text-brand-200" : "text-muted"}`}>
          Education · Opportunity · Climate
        </span>}
      </span>
    </span>
  );
}
