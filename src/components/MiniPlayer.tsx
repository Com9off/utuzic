"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Avatar } from "./Avatar";
import { next, pause, playlistServerState, playlistState, resume, stop, subscribePlaylist } from "./playlist-player";
import { PauseIcon, PlayIcon } from "./PlaylistView";

/** Barre « en écoute » au-dessus des onglets, tant que la playlist tourne (cachée sur le fil plein écran). */
export function MiniPlayer() {
  const pathname = usePathname();
  const s = useSyncExternalStore(subscribePlaylist, playlistState, playlistServerState);
  const t = s.index >= 0 ? s.queue[s.index] : null;
  if (!t || pathname === "/accueil") return null;
  const hasNext = s.index < s.queue.length - 1;
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 px-2 pb-1.5">
      <div className="mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-line-strong bg-surface-2/95 p-1.5 pl-2 shadow-lg backdrop-blur">
        <Link href="/profil?onglet=playlist" className="flex min-w-0 flex-1 items-center gap-2.5" aria-label="Ouvrir ma playlist">
          <Avatar name={t.artist} url={t.artwork} size={36} />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold">{t.title}</span>
            <span className="block truncate text-[11px] text-soft">{t.artist} · Ma playlist</span>
          </span>
        </Link>
        <button type="button" onClick={() => (s.playing ? pause() : resume())} aria-label={s.playing ? "Pause" : "Lecture"} className="flex size-10 items-center justify-center rounded-full bg-ink text-night">
          {s.playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button type="button" onClick={next} disabled={!hasNext} aria-label="Morceau suivant" className="flex size-10 items-center justify-center rounded-full text-ink disabled:opacity-30">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5v14l10-7zM16 5h3v14h-3z" /></svg>
        </button>
        <button type="button" onClick={stop} aria-label="Fermer le lecteur" className="flex size-9 items-center justify-center rounded-full text-mute">✕</button>
      </div>
    </div>
  );
}
