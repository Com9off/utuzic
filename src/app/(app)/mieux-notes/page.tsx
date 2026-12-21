import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { ProBadge } from "@/components/ProBadge";
import { BackLink, Loading } from "@/components/ui";
import { getTopPros } from "@/lib/data";
import { euros } from "@/lib/money";
import { MIN_REVIEWS } from "@/lib/top-pros";
import { CATEGORIES } from "@/lib/types";

export const metadata: Metadata = { title: "Les pros les mieux notés" };

export default function TopProsPage() {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/recherche">Rechercher</BackLink>
      <div>
        <h1 className="font-display text-[26px] font-bold leading-tight">⭐ Les pros les mieux notés</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-soft">
          Par métier, d&apos;après les avis des clients qui ont vraiment réservé. Il faut au moins {MIN_REVIEWS} avis
          pour apparaître, et plus un pro a d&apos;avis, plus sa note compte.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Ranking />
      </Suspense>
    </div>
  );
}

async function Ranking() {
  const groups = await getTopPros();
  return (
    <>
      <nav aria-label="Métiers" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
        {groups.map((g) => (
          <a key={g.cat} href={`#${g.cat}`} className="flex min-h-9 shrink-0 items-center rounded-full border border-line-strong bg-surface px-3.5 text-[13px] font-semibold">
            {CATEGORIES.find((c) => c.key === g.cat)?.plural}
          </a>
        ))}
      </nav>
      {groups.map((g) => (
        <section key={g.cat} id={g.cat} aria-labelledby={`h-${g.cat}`} className="flex scroll-mt-4 flex-col gap-2">
          <h2 id={`h-${g.cat}`} className="mt-2 font-display text-lg font-bold">{CATEGORIES.find((c) => c.key === g.cat)?.plural}</h2>
          {g.pros.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-soft">
              Pas encore assez d&apos;avis ici. Les premiers pros notés apparaîtront après leurs premières réservations.
            </p>
          ) : (
            <ol className="flex flex-col gap-2">
              {g.pros.map(({ creator: c }, i) => {
                const r = c.profile!.rating!;
                const from = c.services.length > 0 ? Math.min(...c.services.map((s) => s.priceCents)) : null;
                return (
                  <li key={c.id}>
                    <Link href={`/c/${c.handle}`} className={`flex items-center gap-3 rounded-2xl border px-3 py-3 ${i === 0 ? "border-neon/60 bg-purple/15" : "border-line bg-surface/85"}`}>
                      <span className="w-6 shrink-0 text-center font-mono text-sm font-bold text-neon">{i + 1}</span>
                      <Avatar name={c.displayName} url={c.avatarUrl} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span className="break-words font-semibold leading-tight">{c.displayName}</span>
                          <ProBadge pro={c.isPro} />
                        </span>
                        <span className="block text-xs text-soft">
                          {c.city}{from !== null && <> · dès {euros(from)}</>}
                        </span>
                      </span>
                      <span className="shrink-0 text-right leading-tight">
                        <span className="block font-semibold">★ {r.average.toLocaleString("fr-FR")}</span>
                        <span className="text-[11px] text-mute">{r.count} avis</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      ))}
    </>
  );
}
