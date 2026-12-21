import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { StyleChips } from "@/components/StyleChips";
import { TrendingTop } from "@/components/TrendingTop";
import { Logo } from "@/components/Logo";
import { Loading } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { asStyle } from "@/lib/styles";
import { getFeed, getFollowedIds, getLikedIds, getRepostedIds, getTrending, getViewer } from "@/lib/data";

export const metadata: Metadata = { title: "Découvrir" };

export default function DiscoverPage(props: PageProps<"/decouvrir">) {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/instrus" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong px-3 text-xs font-semibold">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-neon">
            <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
          </svg>
          Boutique d&apos;instrus
        </Link>
      </header>
      <h1 className="sr-only">Découvrir</h1>
      <Suspense fallback={<Loading />}>
        <Feed searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Feed({ searchParams }: { searchParams: PageProps<"/decouvrir">["searchParams"] }) {
  const style = asStyle((await searchParams).style);
  const [allPosts, viewer, ranked] = await Promise.all([getFeed(), getViewer(), getTrending()]);
  const posts = style ? allPosts.filter((p) => p.genre === style) : allPosts;
  const heat = new Map(ranked.slice(0, 10).map((t) => [t.post.id, t.rank]));
  const [followedIds, likedIds, repostedIds] = viewer
    ? await Promise.all([getFollowedIds(viewer.id), getLikedIds(viewer.id), getRepostedIds(viewer.id)])
    : [[], [], []];
  const reposted = new Set(repostedIds);
  const followed = new Set(followedIds);
  const liked = new Set(likedIds);
  if (allPosts.length === 0) {
    return <p className="text-sm text-soft">Pas encore de pépites ici. Les premières prises arrivent bientôt.</p>;
  }
  const authors = [...new Map(posts.map((p) => [p.author.id, p.author])).values()];
  return (
    <div className="flex flex-col gap-4">
      <TrendingTop ranked={ranked} />
      <div className="mt-2">
        <h2 className="font-display text-[22px] font-bold">Pépites du moment</h2>
        <p className="mt-1 text-[13px] text-soft">
          Moins de 1 000 abonnés. Suis-les tôt : ton badge garde le nombre d&apos;abonnés du jour où tu les as découverts.
        </p>
      </div>
      <StyleChips active={style} href={(s) => (s ? `/decouvrir?style=${encodeURIComponent(s)}` : "/decouvrir")} />
      {posts.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-soft">
          Pas encore de pépite en {style} cette semaine. Publie la tienne : la place est libre.
        </p>
      )}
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
      {posts.map((p) => (
        <PostCard key={p.id} post={p} following={followed.has(p.author.id)} liked={liked.has(p.id)} reposted={reposted.has(p.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showFollow={p.author.id !== viewer?.id} heatRank={heat.get(p.id)} />
      ))}
    </div>
  );
}
