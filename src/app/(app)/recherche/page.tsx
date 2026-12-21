import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { ProBadge } from "@/components/ProBadge";
import { StyleChips } from "@/components/StyleChips";
import { Loading, PageTitle, inputClass } from "@/components/ui";
import { searchCreators } from "@/lib/data";
import { euros } from "@/lib/money";
import { asStyle } from "@/lib/styles";
import { CATEGORIES, categoryLabel } from "@/lib/types";

export const metadata: Metadata = { title: "Rechercher" };

export default function SearchPage(props: PageProps<"/recherche">) {
  return (
    <div className="flex flex-col gap-4">
      <PageTitle>Rechercher</PageTitle>
      <Link href="/mieux-notes" className="flex items-center justify-between gap-3 rounded-2xl border border-neon/50 bg-purple/15 px-4 py-3">
        <span className="min-w-0">
          <span className="block font-semibold">⭐ Les pros les mieux notés</span>
          <span className="block text-xs text-soft">Beatmakers, studios, clippeurs, graphistes, managers</span>
        </span>
        <span aria-hidden="true" className="shrink-0 text-neon">›</span>
      </Link>
      <Suspense fallback={<Loading />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

async function Results({ searchParams }: { searchParams: PageProps<"/recherche">["searchParams"] }) {
  const sp = await searchParams;
  const q = one(sp.q) ?? "";
  const cat = one(sp.cat) ?? "tous";
  const remote = one(sp.distance) === "1";
  const pro = one(sp.pro) === "1";
  const style = asStyle(one(sp.style));
  const results = await searchCreators({ q, cat, remote, pro, style });

  const href = (next: { cat?: string; remote?: boolean; pro?: boolean; style?: string | null }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const c = next.cat ?? cat;
    if (c !== "tous") p.set("cat", c);
    if (next.remote ?? remote) p.set("distance", "1");
    if (next.pro ?? pro) p.set("pro", "1");
    const st = next.style === undefined ? style : next.style;
    if (st) p.set("style", st);
    const s = p.toString();
    return s ? `/recherche?${s}` : "/recherche";
  };

  const chips = [{ key: "tous", plural: "Tous" }, ...CATEGORIES];

  return (
    <>
      <form action="/recherche" className="flex flex-col gap-1.5">
        <label htmlFor="q" className="text-xs text-soft">Nom ou ville</label>
        <div className="flex gap-2">
          <input id="q" name="q" defaultValue={q} placeholder="ex. Marseille, DLX Beats" autoFocus={one(sp.focus) === "ville"} className={inputClass} />
          {cat !== "tous" && <input type="hidden" name="cat" value={cat} />}
          {remote && <input type="hidden" name="distance" value="1" />}
          {pro && <input type="hidden" name="pro" value="1" />}
          {style && <input type="hidden" name="style" value={style} />}
          <button type="submit" className="grad-blue rounded-2xl px-4 font-semibold text-white">OK</button>
        </div>
      </form>

      <nav aria-label="Catégories" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
        {chips.map((c) => {
          const active = cat === c.key;
          return (
            <Link
              key={c.key}
              href={href({ cat: c.key })}
              aria-current={active ? "true" : undefined}
              className={`flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold ${
                active ? "border-purple bg-purple text-white" : "border-line-strong bg-surface text-ink"
              }`}
            >
              {c.plural}
            </Link>
          );
        })}
      </nav>

      <StyleChips active={style} href={(s) => href({ style: s })} />

      <Link
        href={href({ remote: !remote })}
        role="switch"
        aria-checked={remote}
        className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm"
      >
        <span>Seulement les créateurs qui travaillent à distance</span>
        <span className={`flex h-6.5 w-11 shrink-0 items-center rounded-full p-[3px] ${remote ? "justify-end bg-purple" : "justify-start bg-line-strong"}`}>
          <span className="size-5 rounded-full bg-ink" />
        </span>
      </Link>

      <Link
        href={href({ pro: !pro })}
        role="switch"
        aria-checked={pro}
        className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm"
      >
        <span className="flex flex-col">
          <span>Seulement les pros vérifiés</span>
          <span className="text-xs text-mute">Entreprise déclarée, SIRET contrôlé par UTUZIC</span>
        </span>
        <span className={`flex h-6.5 w-11 shrink-0 items-center rounded-full p-[3px] ${pro ? "justify-end bg-purple" : "justify-start bg-line-strong"}`}>
          <span className="size-5 rounded-full bg-ink" />
        </span>
      </Link>

      <p className="text-xs text-mute">
        {results.length} {results.length > 1 ? "créateurs" : "créateur"} partout en France
      </p>

      <ul className="flex flex-col gap-2.5">
        {results.map((c) => {
          const from = c.services[0]?.priceCents;
          return (
            <li key={c.id}>
              <Link href={`/c/${c.handle}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-3">
                <Avatar name={c.displayName} url={c.avatarUrl} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 font-semibold">
                    {c.displayName}
                    <ProBadge pro={c.isPro} />
                  </span>
                  <span className="block text-xs text-soft">{categoryLabel(c.category)} · {c.city}</span>
                  <span className="block text-xs text-neon">
                    {c.remote ? "À distance possible" : "Sur place"}
                    {from !== undefined && ` · dès ${euros(from)}`}
                  </span>
                  {c.profile?.rating && (
                    <span className="block text-xs text-mute">
                      <span className="text-[#ffc542]">★</span> {c.profile.rating.average.toLocaleString("fr-FR")} ({c.profile.rating.count} avis) · répond en {c.profile.responseTime}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {results.length === 0 && (
        <p className="text-sm text-soft">Personne ne correspond pour l&apos;instant. Essaie une autre catégorie.</p>
      )}
    </>
  );
}
