"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, useTransition } from "react";
import { togglePlaylist } from "@/app/actions";
import type { Post } from "@/lib/types";
import { Avatar } from "./Avatar";
import { readDemo, useDemo, writeDemo } from "./demo-store";
import { dropFromQueue, pause, playlistServerState, playlistState, playQueue, resume, subscribePlaylist, type Track } from "./playlist-player";

const NO_IDS: string[] = [];

export function toTrack(p: Post): Track {
  return {
    id: p.id,
    title: p.title,
    artist: p.author.displayName,
    src: p.fileUrl ?? "",
    artwork: p.author.avatarUrl,
    href: `/c/${p.author.handle}#post-${p.id}`,
  };
}

/**
 * « Ma playlist » : les sons et freestyles gardés, à écouter à la suite, même écran verrouillé.
 * En démo, `posts` contient toutes les publications et on garde celles mises de côté dans ce navigateur.
 */
export function PlaylistView({ posts, demo }: { posts: Post[]; demo: boolean }) {
  const demoIds = useDemo("playlist", NO_IDS);
  const [removed, setRemoved] = useState<string[]>([]);
  const [, start] = useTransition();
  const player = useSyncExternalStore(subscribePlaylist, playlistState, playlistServerState);

  const list = demo
    ? demoIds.map((id) => posts.find((p) => p.id === id)).filter((p): p is Post => Boolean(p?.fileUrl))
    : posts.filter((p) => p.fileUrl && !removed.includes(p.id));
  const current = player.index >= 0 ? player.queue[player.index]?.id : null;
  const tracks = list.map(toTrack);

  function remove(id: string) {
    dropFromQueue(id);
    if (demo) {
      writeDemo("playlist", readDemo("playlist", NO_IDS).filter((x) => x !== id));
      return;
    }
    setRemoved((r) => [...r, id]);
    start(async () => {
      await togglePlaylist(id);
    });
  }

  if (list.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-soft">
        Ta playlist est vide. Sur un son ou un freestyle, appuie sur <span className="font-semibold text-ink">＋ Playlist</span> pour le garder ici et l&apos;écouter à la suite, même téléphone verrouillé.
      </p>
    );
  }

  const playingThis = current !== null && list.some((p) => p.id === current);
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-soft">
          {list.length} {list.length > 1 ? "morceaux" : "morceau"} · continue écran verrouillé
        </p>
        <button
          type="button"
          onClick={() => (playingThis ? (player.playing ? pause() : resume()) : playQueue(tracks, 0))}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-night"
        >
          {playingThis && player.playing ? <PauseIcon /> : <PlayIcon />}
          {playingThis ? (player.playing ? "Pause" : "Reprendre") : "Tout écouter"}
        </button>
      </div>
      <ol className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface/85">
        {list.map((p, i) => {
          const on = p.id === current;
          return (
            <li key={p.id} className="flex items-center gap-3 border-b border-line px-3 py-2 last:border-b-0">
              <button
                type="button"
                onClick={() => (on ? (player.playing ? pause() : resume()) : playQueue(tracks, i))}
                aria-label={on && player.playing ? `Mettre en pause ${p.title}` : `Écouter ${p.title}`}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="relative">
                  <Avatar name={p.author.displayName} url={p.author.avatarUrl} size={44} />
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/35 text-white">
                    {on && player.playing ? <PauseIcon /> : <PlayIcon />}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-semibold ${on ? "text-neon" : ""}`}>{p.title}</span>
                  <span className="block truncate text-xs text-soft">
                    {p.author.displayName} · {p.kind === "video" ? "Freestyle vidéo" : "Son"}
                  </span>
                </span>
              </button>
              <Link href={`/c/${p.author.handle}#post-${p.id}`} className="shrink-0 px-1 text-xs text-mute" aria-label={`Voir la publication ${p.title}`}>
                Voir
              </Link>
              <button type="button" onClick={() => remove(p.id)} aria-label={`Retirer ${p.title} de ma playlist`} className="flex size-10 shrink-0 items-center justify-center rounded-full text-mute">
                ✕
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5z" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" />
    </svg>
  );
}
