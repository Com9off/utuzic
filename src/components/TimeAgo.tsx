"use client";

import { useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/money";

const noop = () => () => {};

/** L'âge d'une publication, calculé dans le navigateur (la page serveur reste en cache). */
export function TimeAgo({ iso }: { iso: string }) {
  const label = useSyncExternalStore(noop, () => timeAgo(iso), () => "");
  return <time dateTime={iso} className="whitespace-nowrap">{label}</time>;
}
