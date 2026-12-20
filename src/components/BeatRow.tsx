import Link from "next/link";
import { euros } from "@/lib/money";
import type { Beat } from "@/lib/types";
import { Player } from "./Player";

export function BeatRow({ beat, showCreator = true }: { beat: Beat; showCreator?: boolean }) {
  return (
    <article className="flex flex-col gap-2.5 rounded-3xl border border-line bg-surface/85 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{beat.title}</h3>
          <p className="text-xs text-soft">
            {showCreator && (
              <>
                <Link href={`/c/${beat.creatorHandle}`} className="text-neon">{beat.creatorName}</Link>
                {" · "}
              </>
            )}
            {beat.genre} · {beat.bpm} BPM · {beat.musicalKey}
          </p>
        </div>
        <Link href={`/instrus/${beat.id}`} className="grad-blue inline-flex min-h-10 shrink-0 items-center rounded-xl px-3.5 text-[13px] font-semibold text-white">
          dès {euros(beat.leaseCents)}
        </Link>
      </div>
      <Player id={beat.id} title="Extrait" genre={beat.exclusiveSold ? "exclusif déjà vendu" : null} src={beat.previewUrl} />
    </article>
  );
}
