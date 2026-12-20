"use client";

import Link from "next/link";
import { useDemo } from "./demo-store";

type Item = { id: string; title: string; authorName: string; authorHandle: string };
const NONE: Record<string, boolean> = {};

/** Démo : les publications que tu as republiées (gardées dans le navigateur). */
export function DemoReposts({ posts }: { posts: Item[] }) {
  const reposts = useDemo("reposts", NONE);
  const mine = posts.filter((p) => reposts[p.id]);
  if (mine.length === 0) {
    return <p className="text-sm text-mute">Republie une pépite depuis le fil pour la faire découvrir à tes abonnés.</p>;
  }
  return (
    <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface/60">
      {mine.map((p) => (
        <li key={p.id}>
          <Link href={`/c/${p.authorHandle}#post-${p.id}`} className="flex min-h-14 flex-col justify-center px-4 py-2.5">
            <span className="text-sm font-semibold">{p.title}</span>
            <span className="text-xs text-mute">{p.authorName}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
