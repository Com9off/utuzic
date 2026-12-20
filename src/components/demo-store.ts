"use client";

import { useSyncExternalStore } from "react";

/** Abonnements du mode démo, gardés dans le navigateur. */
const KEY = "utuzic-demo-follows";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const getSnapshot = () => localStorage.getItem(KEY) ?? "{}";
const getServerSnapshot = () => "{}";

function parse(raw: string): Record<string, number> {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function useDemoFollows() {
  return parse(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot));
}

export function readDemoFollows() {
  return parse(getSnapshot());
}

export function writeDemoFollows(value: Record<string, number>) {
  localStorage.setItem(KEY, JSON.stringify(value));
  listeners.forEach((l) => l());
}
