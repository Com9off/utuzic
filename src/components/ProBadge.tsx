/** Pro vérifié (SIRET contrôlé) ou particulier : visible partout où l'on choisit un créateur. */
export function ProBadge({ pro, className = "" }: { pro: boolean; className?: string }) {
  if (pro) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-purple to-electric px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white ${className}`}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
        Pro
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center rounded-full border border-line-strong px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-mute ${className}`}>
      Particulier
    </span>
  );
}
