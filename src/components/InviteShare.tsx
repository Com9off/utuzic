"use client";

import { useState } from "react";
import { inviteLink } from "@/lib/referral";
import { primaryButton, secondaryButton } from "./ui";

/** Code parrain avec boutons Partager et Copier le lien d'invitation. */
export function InviteShare({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const link = () => inviteLink(window.location.origin, code);

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({
        title: "Rejoins-moi sur UTUZIC",
        text: `Le réseau 100 % musique. Inscris-toi avec mon code ${code} :`,
        url: link(),
      });
    } catch {
      // partage annulé
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(link());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line-strong bg-surface/85 p-4">
      <p className="text-xs uppercase tracking-wider text-mute">Ton code parrain</p>
      <p className="font-mono text-3xl font-bold tracking-widest text-neon">{code}</p>
      <p className="text-[13px] text-soft">
        Chaque personne qui s&apos;inscrit avec ton lien compte pour toi, une fois son e-mail confirmé et son profil complété.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={share} className={primaryButton}>Partager</button>
        <button type="button" onClick={copy} className={`${secondaryButton} whitespace-nowrap px-2 text-sm`} aria-live="polite">
          {copied ? "Copié" : "Copier le lien"}
        </button>
      </div>
    </div>
  );
}
