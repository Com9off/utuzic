import Link from "next/link";
import { creditLabel, type Credit } from "@/lib/types";

/** « Chacun à sa place » : qui a fait quoi sur la publication. */
export function Credits({ credits }: { credits: Credit[] }) {
  if (credits.length === 0) return null;
  return (
    <ul aria-label="Crédits" className="flex flex-wrap gap-1.5">
      {credits.map((c) => (
        <li key={`${c.role}-${c.handle}`}>
          <Link
            href={`/c/${c.handle}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line-strong bg-night/60 px-3 text-xs"
          >
            <span className="text-mute">{creditLabel(c.role)}</span>
            <span className="font-semibold text-neon">{c.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
