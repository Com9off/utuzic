import Link from "next/link";
import { STYLES } from "@/lib/styles";

/** Rangée de filtres par style. `href` construit le lien pour un style (null = tous). */
export function StyleChips({ active, href, allLabel = "Tous les styles" }: { active: string | null; href: (style: string | null) => string; allLabel?: string }) {
  const chip = (on: boolean) =>
    `flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold ${
      on ? "border-neon bg-neon/15 text-neon" : "border-line-strong bg-surface text-ink"
    }`;
  return (
    <nav aria-label="Styles" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
      <Link href={href(null)} scroll={false} aria-current={!active ? "true" : undefined} className={chip(!active)}>{allLabel}</Link>
      {STYLES.map((s) => (
        <Link key={s} href={href(s)} scroll={false} aria-current={active === s ? "true" : undefined} className={chip(active === s)}>
          {s}
        </Link>
      ))}
    </nav>
  );
}
