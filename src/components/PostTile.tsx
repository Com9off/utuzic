import Link from "next/link";
import type { Post } from "@/lib/types";

/** Vignette façon Instagram Explore : on touche pour ouvrir la publication sur le profil. */
export function PostTile({ post }: { post: Post }) {
  const bg =
    post.kind === "image" && post.fileUrl
      ? { backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0) 55%), url(${post.fileUrl})` }
      : undefined;
  return (
    <Link
      href={`/c/${post.author.handle}#post-${post.id}`}
      className={`relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-cover bg-center p-2.5 ${
        bg ? "" : post.kind === "video" ? "bg-gradient-to-b from-[#5a1f9a] via-[#231e37] to-[#07060b]" : "bg-gradient-to-br from-electric via-purple to-blood"
      }`}
      style={bg}
    >
      {post.kind === "video" && post.fileUrl && (
        <video src={`${post.fileUrl}#t=0.5`} muted playsInline preload="metadata" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-80" />
      )}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 to-transparent" />
      <span aria-hidden="true" className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-semibold text-white">
        {post.kind === "video" ? "▶ Vidéo" : post.kind === "audio" ? "♪ Son" : "Image"}
      </span>
      <span className="relative line-clamp-2 text-[13px] font-semibold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{post.title}</span>
      <span className="relative truncate text-[11px] text-white/80">{post.author.displayName}{post.genre ? ` · ${post.genre}` : ""}</span>
    </Link>
  );
}
