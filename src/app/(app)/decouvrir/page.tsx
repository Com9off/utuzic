import type { Metadata } from "next";
import { Suspense } from "react";
import { PostCard } from "@/components/PostCard";
import { Logo } from "@/components/Logo";
import { Loading } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getFeed, getFollowedIds, getViewer } from "@/lib/data";

export const metadata: Metadata = { title: "Découvrir" };

export default function DiscoverPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <Logo />
        <span className="rounded-full border border-line-strong px-3 py-1.5 text-xs text-soft">Toute la France</span>
      </header>
      <div>
        <h1 className="font-display text-[22px] font-bold">Pépites du moment</h1>
        <p className="mt-1 text-[13px] text-soft">
          Suis-les tôt : ton badge garde le nombre d&apos;abonnés du jour où tu les as découverts.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Feed />
      </Suspense>
    </div>
  );
}

async function Feed() {
  const [posts, viewer] = await Promise.all([getFeed(), getViewer()]);
  const followed = viewer ? new Set(await getFollowedIds(viewer.id)) : new Set<string>();
  if (posts.length === 0) {
    return <p className="text-sm text-soft">Pas encore de pépites ici. Les premières prises arrivent bientôt.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} following={followed.has(p.author.id)} demo={isDemo} showFollow={p.author.id !== viewer?.id} />
      ))}
    </div>
  );
}
