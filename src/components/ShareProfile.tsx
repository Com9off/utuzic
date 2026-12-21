"use client";

import { useState } from "react";
import { secondaryButton } from "./ui";

/** Partager le lien de son profil (feuille de partage du téléphone, sinon copie). */
export function ShareProfile({ handle, name }: { handle: string; name: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = `${window.location.origin}/c/${handle}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} sur UTUZIC`, url });
      } catch {
        // partage annulé
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={share} className={`${secondaryButton} min-h-10 text-sm`}>
      {copied ? "Lien copié" : "Partager"}
    </button>
  );
}
