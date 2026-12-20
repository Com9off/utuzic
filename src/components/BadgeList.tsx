import Link from "next/link";
import type { Badge } from "@/lib/types";

export function BadgeList({ badges }: { badges: Badge[] }) {
  if (badges.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-mute">
        Aucun badge pour l&apos;instant. Suis un artiste depuis Découvrir pour débloquer ton premier.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {badges.map((b) => (
        <li key={b.creatorHandle}>
          <Link
            href={`/c/${b.creatorHandle}`}
            className="flex items-center gap-3 rounded-2xl border border-purple bg-gradient-to-br from-purple/20 to-blood/10 px-4 py-3"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-neon" aria-hidden="true">
              <circle cx="12" cy="9" r="6" />
              <path d="M8.5 14l-1.5 7 5-2.5 5 2.5-1.5-7" />
            </svg>
            <span>
              <span className="block font-semibold">{b.creatorName}</span>
              <span className="block text-[13px] text-neon">Découvert à {b.followersAtFollow.toLocaleString("fr-FR")} abonnés</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
