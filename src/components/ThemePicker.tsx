"use client";

import { useSyncExternalStore } from "react";

type Theme = "auto" | "light" | "dark";
const KEY = "utuzic-theme";
const listeners = new Set<() => void>();

function read(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : "auto";
  } catch {
    return "auto";
  }
}

function write(t: Theme) {
  try {
    if (t === "auto") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, t);
  } catch {
    // navigation privée : le choix ne tient que pour cette page
  }
  if (t === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", t);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Apparence : comme le téléphone, clair ou sombre. */
export function ThemePicker() {
  const theme = useSyncExternalStore(subscribe, read, () => "auto" as Theme);
  const options: { key: Theme; label: string }[] = [
    { key: "auto", label: "Auto" },
    { key: "light", label: "☀️ Clair" },
    { key: "dark", label: "🌙 Sombre" },
  ];
  return (
    <fieldset className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/85 p-3">
      <legend className="sr-only">Apparence</legend>
      <span className="px-1 text-sm font-semibold">Apparence</span>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => write(o.key)}
            aria-pressed={theme === o.key}
            className={`min-h-10 rounded-lg text-[13px] font-semibold ${theme === o.key ? "bg-purple text-white" : "text-soft"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <span className="px-1 text-[11px] text-mute">« Auto » suit le réglage de ton téléphone. Le fil vidéo reste sombre, comme sur TikTok.</span>
    </fieldset>
  );
}
