import type { Work } from "@/lib/types";
import { Player } from "./Player";
import { VideoPost } from "./VideoPost";

export function Media({ work, author }: { work: Work; author?: { displayName: string; handle: string } }) {
  return (
    <div data-work-id={work.id} data-work-kind={work.kind}>
      <MediaInner work={work} author={author} />
    </div>
  );
}

function MediaInner({ work, author }: { work: Work; author?: { displayName: string; handle: string } }) {
  if (work.kind === "audio") {
    return <Player id={work.id} title={work.title} genre={work.genre} src={work.fileUrl} />;
  }
  if (work.fileUrl && work.kind === "video") {
    return <VideoPost src={work.fileUrl} title={work.title} caption={work.caption} author={author} />;
  }
  if (work.fileUrl && work.kind === "image") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={work.fileUrl} alt={work.title} className="aspect-square w-full rounded-2xl object-cover" />;
  }
  // Données de démo : pas de fichier, on dessine un visuel à la place.
  return (
    <div
      className={`relative flex w-full items-end overflow-hidden rounded-2xl p-4 ${
        work.kind === "video" ? "aspect-[4/5] bg-gradient-to-b from-purple/50 via-surface to-night" : "aspect-square bg-gradient-to-br from-electric/60 via-purple/40 to-blood/50"
      }`}
    >
      {work.kind === "video" && (
        <>
          <span className="absolute left-4 top-4 flex items-center gap-1.5 font-mono text-xs text-white">
            <span aria-hidden="true" className="rec-dot size-2 rounded-full bg-rec" /> REC
          </span>
          <span aria-hidden="true" className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-white/15 backdrop-blur">
            <svg width="22" height="22" viewBox="0 0 16 16" fill="#fff"><path d="M4 2.5v11l9.5-5.5z" /></svg>
          </span>
        </>
      )}
      {work.kind !== "video" && <span className="relative font-display text-lg font-bold">{work.title}</span>}
    </div>
  );
}
