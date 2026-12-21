"use client";

import { useEffect } from "react";
import { countView } from "@/app/actions";

/**
 * Compte les lectures pour le classement « En feu » : un son ou une vidéo lancé, une image vue
 * à moitié pendant une seconde. Une seule lecture par publication et par session.
 */
export function ViewCounter({ demo }: { demo: boolean }) {
  useEffect(() => {
    if (demo) return;
    function count(id: string | undefined) {
      if (!id) return;
      const key = `vu:${id}`;
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch {
        // Navigation privée : on compte quand même, une fois par chargement.
      }
      void countView(id);
    }
    function onPlay(e: Event) {
      if (e.target instanceof HTMLElement) count(e.target.closest<HTMLElement>("[data-work-id]")?.dataset.workId);
    }
    document.addEventListener("play", onPlay, true);

    const timers = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          const el = en.target as HTMLElement;
          if (en.isIntersecting) {
            timers.set(el, window.setTimeout(() => count(el.dataset.workId), 1000));
          } else {
            clearTimeout(timers.get(el));
          }
        }
      },
      { threshold: 0.5 },
    );
    const watch = () => document.querySelectorAll('[data-work-kind="image"]').forEach((el) => io.observe(el));
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("play", onPlay, true);
      io.disconnect();
      mo.disconnect();
      timers.forEach((t) => clearTimeout(t));
    };
  }, [demo]);
  return null;
}
