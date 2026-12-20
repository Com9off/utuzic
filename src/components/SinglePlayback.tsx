"use client";

import { useEffect } from "react";

/**
 * Une seule écoute à la fois : quand un son ou une vidéo démarre, tout ce qui jouait s'arrête.
 * Les vidéos muettes (aperçu de la caméra du REC) ne sont pas concernées.
 */
export function SinglePlayback() {
  useEffect(() => {
    function onPlay(e: Event) {
      const started = e.target;
      if (!(started instanceof HTMLMediaElement) || started.muted) return;
      document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((el) => {
        if (el !== started && !el.paused && !el.muted) el.pause();
      });
    }
    // « play » ne remonte pas dans la page : on l'écoute à la descente.
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, []);
  return null;
}
