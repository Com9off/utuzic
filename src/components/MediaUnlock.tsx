"use client";

import { useEffect } from "react";
import { unlock } from "./media-pool";

/** Débloque le son au premier appui, n'importe où dans l'appli (voir media-pool.ts). */
export function MediaUnlock() {
  useEffect(() => {
    const go = () => {
      unlock();
      document.removeEventListener("touchend", go, true);
      document.removeEventListener("click", go, true);
    };
    document.addEventListener("touchend", go, true);
    document.addEventListener("click", go, true);
    return () => {
      document.removeEventListener("touchend", go, true);
      document.removeEventListener("click", go, true);
    };
  }, []);
  return null;
}
