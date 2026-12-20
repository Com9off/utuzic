"use client";

import { useState } from "react";
import { publishPost } from "@/app/actions";
import { CREDIT_ROLES } from "@/lib/types";
import { inputClass, primaryButton } from "./ui";

type Suggestion = { handle: string; name: string };

export function PublishForm({ suggestions }: { suggestions: Suggestion[] }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState([0]);
  const [pending, setPending] = useState(false);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => setFileName(e.currentTarget.files?.[0]?.name ?? null);

  return (
    <form action={publishPost} onSubmit={() => setPending(true)} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2.5">
        <label className="grad-red flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl text-center font-semibold text-white">
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full border-2 border-white">
            <span className="rec-dot size-4 rounded-full bg-white" />
          </span>
          REC, filmer
          <input type="file" name="file" accept="video/*" capture="user" onChange={onFile} className="sr-only" />
        </label>
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border border-line-strong bg-surface text-center font-semibold">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-neon" aria-hidden="true">
            <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
          </svg>
          Ajouter un son, une vidéo ou une image
          <input type="file" name="file" accept="audio/*,video/*,image/*" onChange={onFile} className="sr-only" />
        </label>
      </div>
      <p className="-mt-2 text-[13px] text-soft" aria-live="polite">
        {fileName ? `Fichier prêt : ${fileName}` : "Freestyle filmé direct, son enregistré ou clip : 50 Mo maximum."}
      </p>

      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Titre
        <input name="title" required maxLength={80} className={inputClass} placeholder="ex. Freestyle dans la cuisine" />
      </label>
      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Texte (facultatif)
        <textarea name="caption" rows={3} maxLength={500} className={inputClass} placeholder="Raconte la prise, l'histoire du son…" />
      </label>
      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Genre (facultatif)
        <input name="genre" maxLength={40} className={inputClass} placeholder="Rap, R&B, Drill…" />
      </label>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-1 font-display text-lg font-bold">Qui a fait quoi ?</legend>
        <p className="text-[13px] text-soft">Tague le beatmaker, le studio, le clippeur… Chacun à sa place : ta publication apparaîtra aussi sur leur profil.</p>
        {rows.map((id, i) => (
          <div key={id} className="flex gap-2">
            <label className="sr-only" htmlFor={`role-${id}`}>Rôle {i + 1}</label>
            <select id={`role-${id}`} name="credit_role" defaultValue="prod" className={`${inputClass} w-[42%]`}>
              {CREDIT_ROLES.map((r) => (
                <option key={r.key} value={r.key}>{r.label}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor={`handle-${id}`}>Identifiant du créateur {i + 1}</label>
            <input id={`handle-${id}`} name="credit_handle" list="creators" placeholder="@identifiant" autoComplete="off" className={inputClass} />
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

      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Envoi en cours…" : "Publier"}
      </button>
    </form>
  );
}
