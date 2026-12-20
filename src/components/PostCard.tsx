import Link from "next/link";
import { followers } from "@/lib/money";
import { categoryLabel, type Post } from "@/lib/types";
import { Avatar } from "./Avatar";
import { Credits } from "./Credits";
import { FollowButton } from "./FollowButton";
import { Media } from "./Media";

export function PostCard({ post, following, demo, showFollow = true }: { post: Post; following: boolean; demo: boolean; showFollow?: boolean }) {
  const a = post.author;
  return (
    <article className="flex flex-col gap-3.5 rounded-3xl border border-line bg-surface/85 p-4">
      <div className="flex items-center gap-3">
        <Link href={`/c/${a.handle}`} aria-label={`Profil de ${a.displayName}`}>
          <Avatar name={a.displayName} url={a.avatarUrl} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/c/${a.handle}`} className="block truncate font-semibold">{a.displayName}</Link>
          <p className="truncate text-xs text-soft">
            {categoryLabel(a.category)} · {a.city} · {followers(a.followersCount)}
          </p>
        </div>
        {showFollow && (
          <FollowButton creatorId={a.id} creatorName={a.displayName} followersCount={a.followersCount} initialFollowing={following} demo={demo} />
        )}
      </div>
      <Media work={post} />
      {(post.kind !== "audio" || post.caption) && (
        <div>
          {post.kind !== "audio" && <h2 className="font-semibold">{post.title}</h2>}
          {post.caption && <p className="text-sm leading-relaxed text-soft">{post.caption}</p>}
        </div>
      )}
      <Credits credits={post.credits} />
    </article>
  );
}
