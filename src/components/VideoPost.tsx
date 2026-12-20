"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  src: string;
  title: string;
  caption?: string | null;
  author?: { displayName: string; handle: string } | null;
};

function clock(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/** Vidéo du fil : lecture au toucher, son coupé ou non, et plein écran façon freestyle vertical. */
export function VideoPost({ src, title, caption, author }: Props) {
  const inline = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [full, setFull] = useState(false);

  function toggle() {
    const v = inline.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setPlaying(false));
    else v.pause();
  }

  function openFull() {
    inline.current?.pause();
    setFull(true);
  }

  function closeFull(at: number) {
    setFull(false);
    if (inline.current) inline.current.currentTime = at;
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-night">
      <video
        ref={inline}
        src={`${src}#t=0.1`}
        playsInline
        muted={muted}
        preload="metadata"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setTime(0)}
        className="aspect-[4/5] w-full cursor-pointer object-cover"
        aria-label={title}
      />

      <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
        <span aria-hidden="true" className={`size-2 rounded-full bg-rec ${playing ? "rec-dot" : ""}`} /> REC
        {duration > 0 && <span className="text-white/70">{clock(playing || time ? duration - time : duration)}</span>}
      </span>

      {!playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label={`Lire ${title}`}
          className="absolute inset-0 m-auto flex size-18 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-md"
        >
          <svg width="26" height="26" viewBox="0 0 16 16" fill="#fff" aria-hidden="true"><path d="M4.5 2.5v11l9.5-5.5z" /></svg>
        </button>
      )}

      <div className="absolute bottom-3 right-3 flex gap-2">
        <button type="button" onClick={() => setMuted(!muted)} aria-pressed={muted} aria-label={muted ? "Remettre le son" : "Couper le son"} className={iconButton}>
          <SoundIcon muted={muted} />
        </button>
        <button type="button" onClick={openFull} aria-label="Plein écran" className={iconButton}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/15">
        <div className="h-full bg-rec" style={{ width: duration ? `${(time / duration) * 100}%` : 0 }} />
      </div>

      {full && <FullScreen src={src} title={title} caption={caption} author={author} start={time} onClose={closeFull} />}
    </div>
  );
}

const iconButton = "flex size-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur";

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {muted ? <path d="M17 9l5 5M22 9l-5 5" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />}
    </svg>
  );
}

function FullScreen({ src, title, caption, author, start, onClose }: Props & { start: number; onClose: (at: number) => void }) {
  const shell = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const v = video.current;
    if (v) {
      v.currentTime = start;
      void v.play().catch(() => setPaused(true));
    }
    closeButton.current?.focus();
    // Vrai plein écran quand le téléphone le permet (Android) ; sinon la vue couvre déjà tout l'écran.
    const el = shell.current;
    if (el?.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [start]);

  function close() {
    onClose(video.current?.currentTime ?? 0);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose(video.current?.currentTime ?? 0);
    }
    function onExit() {
      if (!document.fullscreenElement) onClose(video.current?.currentTime ?? 0);
    }
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onExit);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onExit);
    };
  }, [onClose]);

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  }

  return createPortal(
    <div ref={shell} role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <video
        ref={video}
        src={src}
        playsInline
        loop
        onClick={toggle}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
        className="h-full w-full cursor-pointer object-contain"
      />
      {paused && (
        <button type="button" onClick={toggle} aria-label="Reprendre"
          className="absolute inset-0 m-auto flex size-20 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-md">
          <svg width="28" height="28" viewBox="0 0 16 16" fill="#fff" aria-hidden="true"><path d="M4.5 2.5v11l9.5-5.5z" /></svg>
        </button>
      )}
      <button ref={closeButton} type="button" onClick={close} aria-label="Quitter le plein écran"
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex size-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-24">
        <div className="pointer-events-auto mx-auto flex max-w-md flex-col gap-1.5">
          {author && (
            <Link href={`/c/${author.handle}`} onClick={close} className="self-start font-display text-lg font-bold text-white">
              @{author.handle}
            </Link>
          )}
          <p className="font-semibold text-white">{title}</p>
          {caption && <p className="text-sm leading-relaxed text-white/80">{caption}</p>}
        </div>
        <div className="mx-auto mt-4 h-1 max-w-md overflow-hidden rounded-full bg-white/20">
          <div className="h-full bg-rec" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
