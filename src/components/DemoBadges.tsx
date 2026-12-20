"use client";

import { BadgeList } from "./BadgeList";
import { useDemoFollows } from "./demo-store";

export function DemoBadges({ creators }: { creators: { id: string; handle: string; displayName: string }[] }) {
  const follows = useDemoFollows();
  const badges = Object.entries(follows)
    .map(([id, count]) => {
      const c = creators.find((x) => x.id === id);
      return c ? { creatorHandle: c.handle, creatorName: c.displayName, followersAtFollow: count, followedAt: "" } : null;
    })
    .filter((b) => b !== null)
    .sort((a, b) => a.followersAtFollow - b.followersAtFollow);
  return <BadgeList badges={badges} />;
}
