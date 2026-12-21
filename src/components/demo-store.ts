"use client";

import { useSyncExternalStore } from "react";

/**
 * Petit stockage du mode démo, gardé dans le navigateur :
 * abonnements, j'aime, commentaires, réservations et achats.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const serverSnapshot = () => null;

function parse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useDemo<T>(key: string, fallback: T): T {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(`utuzic-demo-${key}`), serverSnapshot);
  return parse(raw, fallback);
}

export function readDemo<T>(key: string, fallback: T): T {
  return parse(localStorage.getItem(`utuzic-demo-${key}`), fallback);
}

export function writeDemo(key: string, value: unknown) {
  localStorage.setItem(`utuzic-demo-${key}`, JSON.stringify(value));
  listeners.forEach((l) => l());
}

const NO_FOLLOWS: Record<string, number> = {};
export const useDemoFollows = () => useDemo("follows", NO_FOLLOWS);
export const readDemoFollows = () => readDemo("follows", NO_FOLLOWS);
export const writeDemoFollows = (v: Record<string, number>) => writeDemo("follows", v);

/** Premières découvertes : gardées même après un désabonnement (le badge revient au réabonnement). */
const NO_DISCOVERIES: Record<string, number> = {};
export const readDemoDiscoveries = () => readDemo("discoveries", NO_DISCOVERIES);
export const writeDemoDiscoveries = (v: Record<string, number>) => writeDemo("discoveries", v);
