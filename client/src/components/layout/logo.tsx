/** Three falling steps: the cost coming down as the score goes up. */
export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-ink" />
      <rect x="7" y="9" width="5" height="16" rx="1.5" className="fill-white/40" />
      <rect x="13.5" y="14" width="5" height="11" rx="1.5" className="fill-marigold" />
      <rect x="20" y="20" width="5" height="5" rx="1.5" className="fill-emerald-400" />
    </svg>
  );
}
