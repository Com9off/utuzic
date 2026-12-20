import Link from "next/link";
import { followers } from "@/lib/money";
import { categoryLabel, type Post } from "@/lib/types";
import { Avatar } from "./Avatar";
import { Credits } from "./Credits";
import { FollowButton } from "./FollowButton";
import { Media } from "./Media";
import { PostActions } from "./PostActions";

type Props = {
  post: Post;
  following: boolean;
  liked: boolean;
  reposted?: boolean;
  viewerId?: string | null;
  demo: boolean;
  signedIn: boolean;
  showFollow?: boolean;
  showAuthor?: boolean;
};

export function PostCard({ post, following, liked, reposted = false, viewerId = null, demo, signedIn, showFollow = true, showAuthor = true }: Props) {
  const a = post.author;
  return (
    <article id={`post-${post.id}`} className="flex scroll-mt-4 flex-col gap-3 rounded-3xl border border-line bg-surface/85 p-4">
      {showAuthor && (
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
      )}
      <Media work={post} />
      {(post.kind !== "audio" || post.caption) && (
        <div>
          {post.kind !== "audio" && <h2 className="font-semibold">{post.title}</h2>}
          {post.caption && <p className="text-sm leading-relaxed text-soft">{post.caption}</p>}
        </div>
      )}
      <Credits credits={post.credits} />
      <PostActions
        postId={post.id}
        shareUrl={`/c/${a.handle}#post-${post.id}`}
        title={post.title}
        likeCount={post.likeCount}
        initialLiked={liked}
        repostCount={post.repostCount}
        initialReposted={reposted}
        canRepost={post.author.id !== viewerId}
        comments={post.comments}
        demo={demo}
        signedIn={signedIn}
      />
    </article>
  );
}
