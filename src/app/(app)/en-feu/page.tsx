import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PostCard } from "@/components/PostCard";
import { StyleChips } from "@/components/StyleChips";
import { BackLink, Loading } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getFollowedIds, getLikedIds, getPlaylistIds, getRepostedIds, getTrending, getViewer } from "@/lib/data";
import { asStyle } from "@/lib/styles";

export const metadata: Metadata = { title: "En feu" };

export default function HotPage(props: PageProps<"/en-feu">) {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/decouvrir">Découvrir</BackLink>
      <div>
        <h1 className="font-display text-[26px] font-bold">🔥 En feu</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-soft">
          Les artistes dont les publications des 7 derniers jours font le plus réagir par rapport à leurs lectures. Un freestyle
          qui pète chez un petit compte passe devant un gros compte qui stagne.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Hot searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Hot({ searchParams }: { searchParams: PageProps<"/en-feu">["searchParams"] }) {
  const sp = await searchParams;
  const ville = typeof sp.ville === "string" ? sp.ville : null;
  const style = asStyle(sp.style);
  const [ranked, viewer] = await Promise.all([getTrending(), getViewer()]);
  const [followedIds, likedIds, repostedIds, playlistIds] = viewer
    ? await Promise.all([getFollowedIds(viewer.id), getLikedIds(viewer.id), getRepostedIds(viewer.id), getPlaylistIds(viewer.id)])
    : [[], [], [], []];
  const inPlaylist = new Set(playlistIds);
  const followed = new Set(followedIds);
  const liked = new Set(likedIds);
  const reposted = new Set(repostedIds);

  // Classement par style et par ville : on garde le rang général pour la pastille.
  const cities = [...new Set(ranked.map((t) => t.post.author.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const shown = ranked.filter((t) => (!ville || t.post.author.city === ville) && (!style || t.post.genre === style));
  const href = (next: { ville?: string | null; style?: string | null }) => {
    const p = new URLSearchParams();
    const v = next.ville === undefined ? ville : next.ville;
    const st = next.style === undefined ? style : next.style;
    if (v) p.set("ville", v);
    if (st) p.set("style", st);
    const s = p.toString();
    return s ? `/en-feu?${s}` : "/en-feu";
  };
  const chip = (active: boolean) =>
    `flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold ${
      active ? "border-purple bg-purple text-white" : "border-line-strong bg-surface text-ink"
    }`;

  return (
    <>
      <StyleChips active={style} href={(s) => href({ style: s })} />
      <nav aria-label="Villes" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
        <Link href={href({ ville: null })} aria-current={!ville ? "true" : undefined} className={chip(!ville)}>Toute la France</Link>
        {cities.map((c) => (
          <Link key={c} href={href({ ville: c })} aria-current={ville === c ? "true" : undefined} className={chip(ville === c)}>
            {c}
          </Link>
        ))}
      </nav>
      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-soft">
          Rien d&apos;en feu ici cette semaine. Publie ta prise : la place est libre.
        </p>
      ) : (
        shown.map((t) => (
          <PostCard
            key={t.post.id}
            post={t.post}
            following={followed.has(t.post.author.id)}
            liked={liked.has(t.post.id)}
            inPlaylist={inPlaylist.has(t.post.id)}
            reposted={reposted.has(t.post.id)}
            viewerId={viewer?.id}
            demo={isDemo}
            signedIn={Boolean(viewer?.profile)}
            showFollow={t.post.author.id !== viewer?.id}
            heatRank={t.rank}
          />
        ))
      )}
    </>
  );
}
