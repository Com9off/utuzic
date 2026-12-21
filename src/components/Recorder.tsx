"use client";

import { useEffect, useRef, useState } from "react";

export const REC_MAX_SECONDS = 180;

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function pickMime() {
  const types = ["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
  return types.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "";
}

/**
 * Caméra REC plein écran : aperçu, enregistrement avec compteur,
 * arrêt automatique à 3 minutes, puis « Utiliser cette prise ».
 */
export function Recorder({ onDone, onClose }: { onDone: (file: File) => void; onClose: () => void }) {
  const live = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [state, setState] = useState<"starting" | "ready" | "recording" | "review" | "error">("starting");
  const [elapsed, setElapsed] = useState(0);
  const [take, setTake] = useState<{ url: string; file: File } | null>(null);
  const [facing, setFacing] = useState<"user" | "environment">("user");

  useEffect(() => {
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: facing, width: { ideal: 1080 }, height: { ideal: 1920 }, aspectRatio: { ideal: 9 / 16 } }, audio: true })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream.current = s;
        if (live.current) live.current.srcObject = s;
        setState("ready");
      })
      .catch(() => !cancelled && setState("error"));
    if (!navigator.mediaDevices) queueMicrotask(() => setState("error"));
    return () => {
      cancelled = true;
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, [facing]);

  useEffect(() => {
    if (state !== "recording") return;
    const started = Date.now();
    const id = setInterval(() => {
      const s = (Date.now() - started) / 1000;
      setElapsed(s);
      if (s >= REC_MAX_SECONDS) recorder.current?.stop();
    }, 200);
    return () => clearInterval(id);
  }, [state]);

  useEffect(() => () => {
    if (take) URL.revokeObjectURL(take.url);
  }, [take]);

  function start() {
    if (!stream.current) return;
    const mime = pickMime();
    const rec = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
    chunks.current = [];
    rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    rec.onstop = () => {
      const type = rec.mimeType || "video/webm";
      const blob = new Blob(chunks.current, { type: type.split(";")[0] });
      const ext = type.includes("mp4") ? "mp4" : "webm";
      const file = new File([blob], `rec-${Date.now()}.${ext}`, { type: type.split(";")[0] });
      setTake({ url: URL.createObjectURL(blob), file });
      setState("review");
    };
    recorder.current = rec;
    rec.start(1000);
    setElapsed(0);
    setState("recording");
  }

  const left = Math.max(0, REC_MAX_SECONDS - elapsed);

  return (
    <div role="dialog" aria-modal="true" aria-label="Enregistrer une vidéo" className="fixed inset-0 z-50 flex flex-col bg-night">
      <div className="relative flex-1 overflow-hidden">
        {state === "review" && take ? (
          <video src={take.url} controls playsInline className="size-full object-contain" />
        ) : (
          <video ref={live} autoPlay muted playsInline className={`size-full object-cover ${facing === "user" ? "-scale-x-100" : ""}`} />
        )}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-sm text-white">
          <span className="flex items-center gap-2 rounded-full bg-night/70 px-3 py-1.5">
            <span aria-hidden="true" className={`size-2.5 rounded-full bg-rec ${state === "recording" ? "rec-dot" : "opacity-40"}`} />
            {state === "recording" ? `${mmss(elapsed)} / ${mmss(REC_MAX_SECONDS)}` : "REC · 3 min max"}
          </span>
          <button type="button" onClick={onClose} className="min-h-11 rounded-full bg-night/70 px-4">Fermer</button>
        </div>
        {state === "recording" && left <= 10 && (
          <p className="absolute inset-x-0 top-16 text-center font-mono text-white" aria-live="polite">Fin dans {Math.ceil(left)} s</p>
        )}
        {state === "error" && (
          <p className="absolute inset-x-6 top-1/3 rounded-2xl bg-surface p-4 text-center text-sm">
            Impossible d&apos;ouvrir la caméra. Autorise l&apos;accès à la caméra et au micro, ou choisis une vidéo déjà filmée.
          </p>
        )}
        {state === "recording" && (
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/20">
            <div className="h-full bg-rec" style={{ width: `${(elapsed / REC_MAX_SECONDS) * 100}%` }} />
          </div>
        )}
      </div>
      <div className="flex items-center justify-around gap-4 px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {state === "review" && take ? (
          <>
            <button type="button" onClick={() => { setTake(null); setState("ready"); }} className="min-h-12 flex-1 rounded-2xl border border-line-strong font-semibold">
              Recommencer
            </button>
            <button type="button" onClick={() => onDone(take.file)} className="grad-blue min-h-12 flex-1 rounded-2xl font-bold text-white">
              Utiliser cette prise
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setFacing(facing === "user" ? "environment" : "user")}
              disabled={state === "recording"}
              className="min-h-11 rounded-full border border-line-strong px-4 text-sm disabled:opacity-40"
            >
              Retourner
            </button>
            <button
              type="button"
              onClick={() => (state === "recording" ? recorder.current?.stop() : start())}
              disabled={state !== "ready" && state !== "recording"}
              aria-label={state === "recording" ? "Arrêter l'enregistrement" : "Lancer l'enregistrement"}
              className="flex size-20 items-center justify-center rounded-full border-4 border-white disabled:opacity-40"
            >
              <span className={`bg-rec transition-all ${state === "recording" ? "size-8 rounded-md" : "size-14 rounded-full"}`} />
            </button>
            <span className="w-[86px]" />
          </>
        )}
      </div>
    </div>
  );
}
