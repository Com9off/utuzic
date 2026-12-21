import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { StyleChips } from "@/components/StyleChips";
import { TrendingTop } from "@/components/TrendingTop";
import { Loading, inputClass } from "@/components/ui";
import { getFeed, getTrending } from "@/lib/data";
import { asStyle } from "@/lib/styles";
import { CATEGORIES, type Post } from "@/lib/types";

export const metadata: Metadata = { title: "Découvrir" };

const CAT_ICONS: Record<string, string> = {
  artiste: "🎤", beatmaker: "🎹", studio: "🎚️", clippeur: "🎬", graphiste: "🎨", manager: "💼",
};

/** Onglet Découvrir : chercher, explorer par métier et par style, les classements. */
export default function DiscoverPage(props: PageProps<"/decouvrir">) {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[26px] font-bold">Découvrir</h1>
        <Link href="/instrus" className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-3 text-xs font-semibold">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-neon">
            <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
          </svg>
          Boutique d&apos;instrus
        </Link>
      </header>

      <form action="/recherche" role="search" className="relative">
        <label htmlFor="q" className="sr-only">Chercher un créateur ou une ville</label>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute">
          <circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" />
        </svg>
        <input id="q" name="q" type="search" placeholder="Un artiste, un studio, une ville…" className={`${inputClass} pl-10`} />
      </form>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/recherche?focus=ville" className="flex min-h-14 flex-col justify-center rounded-2xl border border-line bg-surface/85 px-3.5 py-2.5">
          <span className="text-sm font-semibold">📍 Près de chez toi</span>
          <span className="text-[11px] text-soft">Cherche par ville</span>
        </Link>
        <Link href="/recherche?distance=1" className="flex min-h-14 flex-col justify-center rounded-2xl border border-line bg-surface/85 px-3.5 py-2.5">
          <span className="text-sm font-semibold">🌐 À distance</span>
          <span className="text-[11px] text-soft">Instrus, mix, covers…</span>
        </Link>
      </div>

      <section aria-labelledby="metiers" className="flex flex-col gap-2.5">
        <h2 id="metiers" className="font-display text-lg font-bold">Par métier</h2>
        <ul className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => (
            <li key={c.key}>
              <Link href={`/recherche?cat=${c.key}`} className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-surface/85 px-1 text-center">
                <span aria-hidden="true" className="text-2xl">{CAT_ICONS[c.key]}</span>
                <span className="text-[12px] font-semibold leading-tight">{c.plural}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/mieux-notes" className="flex items-center justify-between gap-3 rounded-2xl border border-neon/50 bg-purple/15 px-4 py-3">
        <span className="min-w-0">
          <span className="block font-semibold">⭐ Les pros les mieux notés</span>
          <span className="block text-xs text-soft">Beatmakers, studios, clippeurs, graphistes, managers</span>
        </span>
        <span aria-hidden="true" className="shrink-0 text-neon">›</span>
      </Link>

      <Suspense fallback={<Loading />}>
        <Explore searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Explore({ searchParams }: { searchParams: PageProps<"/decouvrir">["searchParams"] }) {
  const style = asStyle((await searchParams).style);
  const [allPosts, ranked] = await Promise.all([getFeed(), getTrending()]);
  const posts = style ? allPosts.filter((p) => p.genre === style) : allPosts;
  const authors = [...new Map(allPosts.map((p) => [p.author.id, p.author])).values()];
  return (
    <>
      <TrendingTop ranked={ranked} />

      <section aria-labelledby="pepites" className="flex flex-col gap-3">
        <div>
          <h2 id="pepites" className="font-display text-lg font-bold">Pépites du moment</h2>
          <p className="text-xs leading-snug text-soft">
            Moins de 1 000 abonnés. Suis-les tôt : ton badge garde le nombre d&apos;abonnés du jour où tu les as découverts.
          </p>
        </div>
        <ul aria-label="Pépites à découvrir" className="-mx-5 flex gap-3.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {authors.map((a) => (
            <li key={a.id} className="shrink-0">
              <Link href={`/c/${a.handle}`} className="flex w-[72px] flex-col items-center gap-1.5">
                <span className="grad-red rounded-full p-[2.5px]">
                  <span className="block rounded-full bg-night p-[2.5px]">
                    <Avatar name={a.displayName} url={a.avatarUrl} size={58} />
                  </span>
                </span>
                <span className="w-full truncate text-center text-[11px] text-soft">{a.displayName}</span>
              </Link>
            </li>
          ))}
        </ul>
        <StyleChips active={style} href={(s) => (s ? `/decouvrir?style=${encodeURIComponent(s)}` : "/decouvrir")} />
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-soft">
            Pas encore de pépite en {style} cette semaine. Publie la tienne : la place est libre.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-2">
            {posts.map((p) => (
              <li key={p.id}>
                <Tile post={p} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

/** Vignette façon Instagram Explore : on touche pour ouvrir la publication sur le profil. */
function Tile({ post }: { post: Post }) {
  const bg =
    post.kind === "image" && post.fileUrl
      ? { backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0) 55%), url(${post.fileUrl})` }
      : undefined;
  return (
    <Link
      href={`/c/${post.author.handle}#post-${post.id}`}
      className={`relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-cover bg-center p-2.5 ${
        bg ? "" : post.kind === "video" ? "bg-gradient-to-b from-purple/60 via-surface-2 to-night" : "bg-gradient-to-br from-electric/60 via-purple/40 to-blood/50"
      }`}
      style={bg}
    >
      {post.kind === "video" && post.fileUrl && (
        <video src={`${post.fileUrl}#t=0.5`} muted playsInline preload="metadata" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-80" />
      )}
      <span aria-hidden="true" className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-semibold text-white">
        {post.kind === "video" ? "▶ Vidéo" : post.kind === "audio" ? "♪ Son" : "Image"}
      </span>
      <span className="relative line-clamp-2 text-[13px] font-semibold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{post.title}</span>
      <span className="relative truncate text-[11px] text-white/80">{post.author.displayName}{post.genre ? ` · ${post.genre}` : ""}</span>
    </Link>
  );
}
