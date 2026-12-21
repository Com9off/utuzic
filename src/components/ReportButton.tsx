"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reportContent } from "@/app/actions";
import { REPORT_REASONS, type ReportReason, type ReportTarget } from "@/lib/moderation";
import { primaryButton } from "./ui";

/** « Signaler » : ouvre un panneau avec les motifs. Chaque signalement est relu par l'équipe. */
export function ReportButton({ target, targetId, label, demo, signedIn, asRow = false }: {
  target: ReportTarget; targetId: string; label: string; demo: boolean; signedIn: boolean;
  /** Ligne « Signaler » dans un panneau (partage), au lieu de la petite icône. */
  asRow?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return;
    if (demo) {
      setDone(true);
      return;
    }
    start(async () => {
      await reportContent(target, targetId, reason, details);
      setDone(true);
    });
  }

  function close() {
    setOpen(false);
    setReason(null);
    setDetails("");
    setDone(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => (signedIn || demo ? setOpen(true) : router.push("/connexion"))}
        aria-label={`Signaler ${label}`}
        className={asRow ? "flex min-h-12 w-full items-center gap-3 rounded-2xl px-1 text-sm text-soft" : "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-mute"}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 21V4h11l-1.5 4L16 12H5" />
        </svg>
        {asRow && <span>Signaler</span>}
      </button>
      <dialog
        ref={dialog}
        onClose={close}
        aria-label={`Signaler ${label}`}
        className="m-0 mt-auto w-full max-w-none rounded-t-3xl border-t border-line bg-surface p-0 text-ink backdrop:bg-black/60 sm:m-auto sm:max-w-md sm:rounded-3xl"
      >
        <div className="flex flex-col gap-4 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
          {done ? (
            <>
              <h2 className="font-display text-lg font-bold">Merci, c&apos;est noté.</h2>
              <p className="text-sm leading-relaxed text-soft">
                L&apos;équipe UTUZIC relit chaque signalement, en général sous 24 h. La personne signalée ne sait pas que c&apos;est toi.
                {demo && " (En démo, rien n'est envoyé.)"}
              </p>
              <button type="button" onClick={close} className={primaryButton}>Fermer</button>
            </>
          ) : (
            <form onSubmit={send} className="flex flex-col gap-3">
              <h2 className="font-display text-lg font-bold">Pourquoi tu signales {label}{"\u00a0?"}</h2>
              <fieldset className="flex flex-col gap-1.5">
                <legend className="sr-only">Motif</legend>
                {REPORT_REASONS.map((r) => (
                  <label key={r.key} className={`flex min-h-12 items-center gap-3 rounded-2xl border px-4 text-sm ${reason === r.key ? "border-neon bg-purple/15" : "border-line"}`}>
                    <input type="radio" name="reason" value={r.key} checked={reason === r.key} onChange={() => setReason(r.key)} className="size-4 accent-purple" />
                    {r.label}
                  </label>
                ))}
              </fieldset>
              <label className="flex flex-col gap-1.5 text-xs text-soft">
                Un détail à ajouter ? (facultatif)
                <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} rows={2}
                  className="rounded-2xl border border-line-strong bg-night px-3.5 py-2.5 text-ink" />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button type="button" onClick={close} className="min-h-12 rounded-2xl border border-line-strong font-semibold">Annuler</button>
                <button type="submit" disabled={!reason || pending} className={primaryButton}>Envoyer</button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
