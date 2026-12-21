import type { Metadata } from "next";
import { Suspense } from "react";
import { FullFeed } from "@/components/FullFeed";
import { isDemo } from "@/lib/config";
import { getFeed, getFollowedIds, getFollowingFeed, getLikedIds, getPlaylistIds, getRepostedIds, getTrending, getViewer } from "@/lib/data";
import type { Post } from "@/lib/types";

export const metadata: Metadata = { title: "Accueil" };

export default function HomeFeedPage() {
  return (
    <>
      <h1 className="sr-only">Accueil</h1>
      <Suspense fallback={<div className="fixed inset-0 bottom-16 bg-black" />}>
        <Home />
      </Suspense>
    </>
  );
}

async function Home() {
  const [feed, ranked, viewer] = await Promise.all([getFeed(), getTrending(), getViewer()]);
  const [followedIds, likedIds, repostedIds, following, playlistIds] = await Promise.all([
    viewer ? getFollowedIds(viewer.id) : Promise.resolve([] as string[]),
    viewer ? getLikedIds(viewer.id) : Promise.resolve([] as string[]),
    viewer ? getRepostedIds(viewer.id) : Promise.resolve([] as string[]),
    getFollowingFeed(viewer?.id ?? null),
    viewer ? getPlaylistIds(viewer.id) : Promise.resolve([] as string[]),
  ]);

  // « Pour toi » : les 3 artistes en feu d'abord (même au-dessus de 1 000 abonnés), puis le fil des pépites.
  const seen = new Set<string>();
  const pourToi: Post[] = [];
  for (const p of [...ranked.slice(0, 3).map((t) => t.post), ...feed]) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    pourToi.push(p);
  }

  return (
    <FullFeed
      pourToi={pourToi}
      enFeu={ranked.map(({ post, rank }) => ({ post, rank }))}
      abonnements={following}
      likedIds={likedIds}
      repostedIds={repostedIds}
      playlistIds={playlistIds}
      followedIds={followedIds}
      viewerId={viewer?.id ?? null}
      demo={isDemo}
      signedIn={Boolean(viewer?.profile)}
    />
  );
}
