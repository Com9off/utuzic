"use client";

/**
 * Lecteur de « Ma playlist ».
 *
 * Un seul lecteur son pour toute la visite, qui enchaîne les morceaux. Les vidéos (freestyles) sont lues
 * par leur piste son : un lecteur son continue quand l'écran se verrouille, une vidéo s'arrête.
 * Les commandes de l'écran verrouillé (titre, artiste, photo, lecture, pause, suivant, précédent)
 * passent par la Media Session du navigateur.
 */
export type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  artwork: string | null;
  href: string;
};

type State = { queue: Track[]; index: number; playing: boolean };

let el: HTMLAudioElement | null = null;
let state: State = { queue: [], index: -1, playing: false };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = state.index < 0 ? "none" : state.playing ? "playing" : "paused";
}

export function subscribePlaylist(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const playlistState = () => state;
const EMPTY: State = { queue: [], index: -1, playing: false };
export const playlistServerState = () => EMPTY;

function player() {
  if (!el) {
    el = document.createElement("audio");
    el.preload = "auto";
    el.hidden = true;
    // Dans la page, pour que « une seule écoute à la fois » coupe le fil quand la playlist démarre, et inversement.
    document.body.appendChild(el);
    el.addEventListener("play", () => set({ playing: true }));
    el.addEventListener("pause", () => set({ playing: false }));
    el.addEventListener("ended", () => (state.index < state.queue.length - 1 ? go(state.index + 1) : set({ playing: false })));
    el.addEventListener("timeupdate", syncPosition);
    setupMediaSession();
  }
  return el;
}

function syncPosition() {
  if (!el || !("mediaSession" in navigator) || !Number.isFinite(el.duration) || el.duration <= 0) return;
  try {
    navigator.mediaSession.setPositionState({ duration: el.duration, position: Math.min(el.currentTime, el.duration), playbackRate: el.playbackRate });
  } catch {
    // navigateur sans barre de progression sur l'écran verrouillé
  }
}

function setupMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  const on = (action: MediaSessionAction, fn: MediaSessionActionHandler) => {
    try {
      ms.setActionHandler(action, fn);
    } catch {
      // action non prise en charge
    }
  };
  on("play", () => resume());
  on("pause", () => pause());
  on("nexttrack", () => next());
  on("previoustrack", () => previous());
  on("seekto", (d) => {
    if (el && typeof d.seekTime === "number") el.currentTime = d.seekTime;
  });
}

function describe(t: Track) {
  if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
  const art = t.artwork ? new URL(t.artwork, location.origin).toString() : new URL("/icon-512.png", location.origin).toString();
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title,
    artist: t.artist,
    album: "Ma playlist · UTUZIC",
    artwork: [{ src: art, sizes: "512x512", type: art.endsWith(".png") ? "image/png" : "image/jpeg" }],
  });
}

function go(index: number) {
  const t = state.queue[index];
  if (!t) return;
  const a = player();
  a.src = t.src;
  a.currentTime = 0;
  set({ index });
  describe(t);
  a.play().catch(() => set({ playing: false }));
}

/** À appeler pendant un appui (« Tout écouter », un morceau de la liste). */
export function playQueue(queue: Track[], start = 0) {
  set({ queue });
  go(start);
}

export function resume() {
  if (!el || state.index < 0) return;
  // Si un autre morceau a pris la main entre-temps (fil), on relance le bon.
  if (!el.src.endsWith(state.queue[state.index].src)) return go(state.index);
  el.play().catch(() => set({ playing: false }));
}

export function pause() {
  el?.pause();
}

export function next() {
  if (state.index < state.queue.length - 1) go(state.index + 1);
}

export function previous() {
  if (el && el.currentTime > 3) {
    el.currentTime = 0;
    return;
  }
  if (state.index > 0) go(state.index - 1);
}

export function stop() {
  el?.pause();
  if (el) el.removeAttribute("src");
  set({ queue: [], index: -1, playing: false });
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = null;
}

/** Retire un morceau de la file en cours (quand on l'enlève de sa playlist). */
export function dropFromQueue(id: string) {
  const i = state.queue.findIndex((t) => t.id === id);
  if (i < 0) return;
  if (i === state.index) {
    const queue = state.queue.filter((t) => t.id !== id);
    if (queue.length === 0) return stop();
    set({ queue });
    go(Math.min(i, queue.length - 1));
    return;
  }
  set({ queue: state.queue.filter((t) => t.id !== id), index: i < state.index ? state.index - 1 : state.index });
}
