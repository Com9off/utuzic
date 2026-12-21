"use client";

import { useEffect, useState, useTransition } from "react";
import { toggleFollow } from "@/app/actions";
import { readDemoDiscoveries, readDemoFollows, useDemoFollows, writeDemoDiscoveries, writeDemoFollows } from "./demo-store";

type Props = {
  creatorId: string;
  creatorName: string;
  followersCount: number;
  initialFollowing: boolean;
  demo: boolean;
  wide?: boolean;
  /** Petit bouton à côté d'un nom, dans le fil. */
  compact?: boolean;
  /** Pastille « + » sous l'avatar, sur le fil plein écran. */
  mini?: boolean;
};

export function FollowButton({ creatorId, creatorName, followersCount, initialFollowing, demo, wide, compact, mini }: Props) {
  const [serverFollowing, setFollowing] = useState(initialFollowing);
  const demoFollows = useDemoFollows();
  const following = demo ? Boolean(demoFollows[creatorId]) : serverFollowing;
  const [toast, setToast] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  function onClick() {
    if (demo) {
      const all = readDemoFollows();
      if (all[creatorId]) {
        delete all[creatorId];
      } else {
        const found = readDemoDiscoveries();
        const first = found[creatorId];
        all[creatorId] = first ?? followersCount + 1;
        if (!first) writeDemoDiscoveries({ ...found, [creatorId]: followersCount + 1 });
        setToast(
          first
            ? `Badge retrouvé : tu avais découvert ${creatorName} à ${first} abonnés.`
            : `Badge débloqué : tu as découvert ${creatorName} à ${followersCount + 1} abonnés.`,
        );
      }
      writeDemoFollows(all);
      return;
    }
    start(async () => {
      const res = await toggleFollow(creatorId);
      setFollowing(res.following);
      if (res.following && res.followersAtFollow) {
        setToast(`Badge débloqué : tu as découvert ${creatorName} à ${res.followersAtFollow} abonnés.`);
      }
    });
  }

  const toastBox = toast && (
    <div role="status" className="grad-red fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-2xl px-4 py-3 text-[13px] font-semibold text-white shadow-lg">
      {toast}
    </div>
  );

  if (mini) {
    return (
      <>
        <button
          type="button"
          onClick={onClick}
          disabled={pending}
          aria-pressed={following}
          aria-label={following ? `Ne plus suivre ${creatorName}` : `Suivre ${creatorName}`}
          className={`flex size-6 items-center justify-center rounded-full text-sm font-bold leading-none ${following ? "bg-white text-purple" : "bg-rec text-white"}`}
        >
          {following ? "✓" : "+"}
        </button>
        {toastBox}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={following}
        className={`min-h-9 shrink-0 rounded-full text-[13px] font-semibold ${compact ? "px-3" : "px-4"} ${wide ? "min-h-11 w-full rounded-2xl" : ""} ${
          following ? "border border-line-strong text-ink" : "bg-purple text-white"
        }`}
      >
        {following ? "Abonné" : "Suivre"}
      </button>
      {toast && (
        <div role="status" className="grad-red fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-2xl px-4 py-3 text-[13px] font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </>
  );
}
