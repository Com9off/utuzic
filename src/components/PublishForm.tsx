"use client";

import { useRef, useState } from "react";
import { publishPost } from "@/app/actions";
import { CREDIT_ROLES } from "@/lib/types";
import { REC_MAX_SECONDS, Recorder } from "./Recorder";
import { inputClass, primaryButton } from "./ui";
import { STYLES } from "@/lib/styles";

type Suggestion = { handle: string; name: string };

export function PublishForm({ suggestions, demo = false }: { suggestions: Suggestion[]; demo?: boolean }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState([0]);
  const [pending, setPending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [landscape, setLandscape] = useState(false);
  const [tooLong, setTooLong] = useState(false);
  const recInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function showPreview(file: File) {
    setFileName(file.name);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return file.type.startsWith("video/") ? URL.createObjectURL(file) : null;
    });
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    setTooLong(false);
    showPreview(file);
    // Une prise filmée avec l'appareil photo ne doit pas dépasser 3 minutes
    if (e.currentTarget === recInput.current && file.type.startsWith("video/")) {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => {
        if (v.duration > REC_MAX_SECONDS + 1) {
          setTooLong(true);
          if (recInput.current) recInput.current.value = "";
          setFileName(null);
          setPreview(null);
        }
      };
      v.src = URL.createObjectURL(file);
    }
  }

  function applyTake(file: File) {
    setRecording(false);
    if (fileInput.current) fileInput.current.value = "";
    const dt = new DataTransfer();
    dt.items.add(file);
    if (recInput.current) recInput.current.files = dt.files;
    setTooLong(false);
    showPreview(file);
  }

  return (
    <form action={publishPost} onSubmit={() => setPending(true)} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="grad-red relative flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl px-2 text-center text-sm font-semibold leading-snug text-white">
          <button type="button" onClick={() => setRecording(true)} className="absolute inset-0 rounded-3xl" aria-label="REC, filmer (3 minutes maximum)" />
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full border-2 border-white">
            <span className="rec-dot size-4 rounded-full bg-white" />
          </span>
          REC, filmer
          <span className="text-[11px] font-normal">3 min max</span>
          <input ref={recInput} type="file" name="file" accept="video/*" capture="user" onChange={onFile} className="sr-only" tabIndex={-1} aria-hidden="true" />
        </div>
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border border-line-strong bg-surface px-2 text-center text-sm font-semibold leading-snug">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-neon" aria-hidden="true">
            <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
          </svg>
          Ajouter un fichier
          <span className="-mt-1 text-[11px] font-normal text-mute">son, vidéo ou image</span>
          <input ref={fileInput} type="file" name="file" accept="audio/*,video/*,image/*" onChange={onFile} className="sr-only" />
        </label>
      </div>
      <p className={`-mt-2 text-[13px] ${tooLong ? "text-rec" : "text-soft"}`} aria-live="polite">
        {tooLong
          ? "Ta prise dépasse 3 minutes : coupe-la ou refais un REC."
          : fileName
            ? `Fichier prêt : ${fileName}`
            : "Freestyle filmé direct à la verticale (3 min max), son enregistré ou clip : 50 Mo maximum."}
      </p>
      {preview && (
        <>
          <video
            src={preview}
            controls
            playsInline
            onLoadedMetadata={(e) => setLandscape(e.currentTarget.videoWidth > e.currentTarget.videoHeight)}
            className={`-mt-2 mx-auto w-full rounded-2xl bg-black ${landscape ? "aspect-video object-contain" : "aspect-[9/16] max-h-[62svh] object-cover"}`}
          />
          {landscape && (
            <p className="-mt-2 text-xs leading-relaxed text-soft">
              Ta vidéo est à l&apos;horizontale : dans le fil, elle aura des bandes noires. Filme à la verticale (format 9:16) pour remplir l&apos;écran, comme sur TikTok.
            </p>
          )}
        </>
      )}
      {recording && <Recorder onDone={applyTake} onClose={() => setRecording(false)} />}

      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Titre
        <input name="title" required maxLength={80} className={inputClass} placeholder="ex. Freestyle dans la cuisine" />
      </label>
      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Texte (facultatif)
        <textarea name="caption" rows={3} maxLength={500} className={inputClass} placeholder="Raconte la prise, l'histoire du son…" />
      </label>
      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Style
        <select name="genre" defaultValue="" className={inputClass}>
          <option value="">Pas de style (photo, coulisses…)</option>
          {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-1 font-display text-lg font-bold">Qui a fait quoi ?</legend>
        <p className="text-[13px] text-soft">Tague le beatmaker, le studio, le clippeur… Chacun à sa place : ta publication apparaîtra aussi sur leur profil.</p>
        {rows.map((id, i) => (
          <div key={id} className="flex gap-2">
            <label className="sr-only" htmlFor={`role-${id}`}>Rôle {i + 1}</label>
            <select id={`role-${id}`} name="credit_role" defaultValue="prod" className={`${inputClass.replace("w-full ", "")} w-[40%] shrink-0 px-3`}>
              {CREDIT_ROLES.map((r) => (
                <option key={r.key} value={r.key}>{r.label}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor={`handle-${id}`}>Identifiant du créateur {i + 1}</label>
            <input id={`handle-${id}`} name="credit_handle" list="creators" placeholder="@pseudo" autoComplete="off" className={`${inputClass} min-w-0 px-3`} />
          </div>
        ))}
        {rows.length < 8 && (
          <button type="button" onClick={() => setRows([...rows, Math.max(...rows) + 1])} className="min-h-11 self-start text-sm font-semibold text-neon">
            + Ajouter quelqu&apos;un
          </button>
        )}
        <datalist id="creators">
          {suggestions.map((s) => (
            <option key={s.handle} value={s.handle}>{s.name}</option>
          ))}
        </datalist>
      </fieldset>

      <button type="submit" disabled={pending || demo} className={primaryButton}>
        {demo ? "Envoi désactivé en démo" : pending ? "Envoi en cours…" : "Publier"}
      </button>
    </form>
  );
}
