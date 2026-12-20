"use client";

import { useRef, useState } from "react";

/** Lecteur compact : forme d'onde stylisée + lecture du fichier s'il existe. */
export function Player({ id, title, genre, src }: { id: string; title: string; genre?: string | null; src?: string | null }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const seed = [...id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);
  const bars = Array.from({ length: 32 }, (_, i) => 6 + ((seed * (i + 3) * 17) % 19));

  function toggle() {
    const el = audio.current;
    if (!el) {
      setPlaying(!playing);
      return;
    }
    if (playing) el.pause();
    else void el.play().catch(() => setPlaying(false));
  }

  const lit = src ? Math.round(progress * bars.length) : playing ? Math.round(bars.length / 2) : 0;

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-night/80 px-3 py-2.5">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Mettre en pause ${title}` : `Écouter ${title}`}
        className="grad-blue flex size-11 shrink-0 items-center justify-center rounded-full"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="#fff">
          {playing ? (
            <>
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </>
          ) : (
            <path d="M4 2.5v11l9.5-5.5z" />
          )}
        </svg>
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">
          {title} {genre && <span className="font-normal text-mute">· {genre}</span>}
        </p>
        <div
          className={`mt-1.5 flex h-6 items-center gap-0.5 ${src ? "cursor-pointer" : ""}`}
          aria-hidden="true"
          onClick={(e) => {
            const el = audio.current;
            if (!el || !el.duration) return;
            const box = e.currentTarget.getBoundingClientRect();
            el.currentTime = ((e.clientX - box.left) / box.width) * el.duration;
            if (el.paused) void el.play().catch(() => setPlaying(false));
          }}
        >
          {bars.map((h, i) => (
            <span key={i} className={`w-1 rounded-sm transition-colors ${i < lit ? "bg-neon" : "bg-line-strong"}`} style={{ height: h }} />
          ))}
        </div>
      </div>
      {src && duration > 0 && (
        <span className="shrink-0 font-mono text-[11px] text-mute">
          {Math.floor((duration * (1 - progress)) / 60)}:{String(Math.floor((duration * (1 - progress)) % 60)).padStart(2, "0")}
        </span>
      )}
      {src && (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
          onEnded={() => setProgress(0)}
        />
      )}
    </div>
  );
}
