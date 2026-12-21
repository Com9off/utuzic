"use client";

/**
 * Lecteurs partagés du fil plein écran.
 *
 * Sur iPhone, un son ne peut démarrer tout seul que sur un lecteur qui a déjà été lancé pendant un
 * appui. On garde donc UN lecteur vidéo et UN lecteur son pour toute la visite : au tout premier appui
 * dans l'appli (n'importe où : « Je découvre », un onglet…), on les « débloque » avec un silence.
 * Ensuite, le fil les réutilise d'une publication à l'autre et le son démarre directement, comme sur TikTok.
 */
let video: HTMLVideoElement | null = null;
let audio: HTMLAudioElement | null = null;
let unlocked = false;
const listeners = new Set<() => void>();

export function pool() {
  if (!video) {
    video = document.createElement("video");
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.loop = true;
    video.preload = "auto";
    audio = document.createElement("audio");
    audio.loop = true;
    audio.preload = "auto";
  }
  return { video: video!, audio: audio! };
}

export function isUnlocked() {
  return unlocked;
}

export function onUnlock(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** À appeler pendant un appui de la personne. */
export function unlock() {
  if (unlocked) return;
  const { video: v, audio: a } = pool();
  const prime = (el: HTMLMediaElement, src: string) => {
    if (!el.src) el.src = src;
    el.muted = false;
    const p = el.play();
    // On ne coupe que le silence : si le fil a déjà mis une vraie vidéo, on la laisse jouer.
    return p ? p.then(() => { if (el.src.endsWith(src)) el.pause(); }) : Promise.resolve();
  };
  unlocked = true;
  Promise.allSettled([prime(v, "/silence.mp4"), prime(a, "/silence.mp3")]).then(() => listeners.forEach((l) => l()));
  listeners.forEach((l) => l());
}
