import Link from "next/link";
import { followers } from "@/lib/money";
import { categoryLabel, type Post } from "@/lib/types";
import { Avatar } from "./Avatar";
import { Credits } from "./Credits";
import { FollowButton } from "./FollowButton";
import { Media } from "./Media";
import { PostActions } from "./PostActions";
import { ProBadge } from "./ProBadge";
import { TimeAgo } from "./TimeAgo";

type Props = {
  post: Post;
  following: boolean;
  liked: boolean;
  inPlaylist?: boolean;
  reposted?: boolean;
  viewerId?: string | null;
  demo: boolean;
  signedIn: boolean;
  showFollow?: boolean;
  showAuthor?: boolean;
  /** Place dans le classement « En feu », s'il y est. */
  heatRank?: number;
};

export function PostCard({ post, following, liked, inPlaylist = false, reposted = false, viewerId = null, demo, signedIn, showFollow = true, showAuthor = true, heatRank }: Props) {
  const a = post.author;
  return (
    <article id={`post-${post.id}`} className="flex scroll-mt-4 flex-col gap-3 rounded-3xl border border-line bg-gradient-to-b from-surface-2/90 to-surface/85 p-4 shadow-[0_10px_40px_-20px_rgba(155,48,255,0.45)]">
      {showAuthor && (
        <div className="flex items-start gap-3">
          <Link href={`/c/${a.handle}`} aria-label={`Profil de ${a.displayName}`} className="shrink-0">
            <Avatar name={a.displayName} url={a.avatarUrl} size={44} />
          </Link>
          <div className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <Link href={`/c/${a.handle}`} className="break-words font-semibold leading-tight">{a.displayName}</Link>
              <ProBadge pro={a.isPro} />
            </span>
            <p className="mt-0.5 text-xs leading-snug text-soft">
              {categoryLabel(a.category)} · {a.city}
            </p>
            <p className="text-[11px] leading-snug text-mute">
              {followers(a.followersCount)} · <TimeAgo iso={post.createdAt} />
            </p>
          </div>
          {showFollow && (
            <FollowButton compact creatorId={a.id} creatorName={a.displayName} followersCount={a.followersCount} initialFollowing={following} demo={demo} />
          )}
        </div>
      )}
      {heatRank && (
        <a href="/en-feu" className="-mb-1 inline-flex self-start items-center gap-1 rounded-full bg-gradient-to-r from-blood to-[#ff6a3d] px-2.5 py-1 text-[11px] font-bold text-white">
          🔥 En feu · n°{heatRank} cette semaine
        </a>
      )}
      <Media work={post} author={{ displayName: a.displayName, handle: a.handle }} />
      {(post.kind !== "audio" || post.caption) && (
        <div>
          {post.kind !== "audio" && <h2 className="font-semibold">{post.title}</h2>}
          {post.caption && <p className="text-sm leading-relaxed text-soft">{post.caption}</p>}
        </div>
      )}
      {post.genre && post.kind !== "audio" && (
        <Link href={`/decouvrir?style=${encodeURIComponent(post.genre)}`} className="-mt-1 self-start text-xs font-semibold text-neon">
          #{post.genre}
        </Link>
      )}
      <Credits credits={post.credits} />
      {post.source && (
        <a href={post.source.url} target="_blank" rel="noopener noreferrer" className="-mt-1 text-[11px] leading-snug text-mute underline-offset-2 hover:underline">
          ♪ {post.source.label}
        </a>
      )}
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
        playable={post.kind !== "image" && Boolean(post.fileUrl)}
        initialInPlaylist={inPlaylist}
      />
    </article>
  );
}
