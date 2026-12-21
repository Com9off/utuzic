"use client";

import { useState } from "react";
import { saveProfile } from "@/app/actions";
import { CATEGORIES, type AccountType } from "@/lib/types";
import { PhotoPicker } from "./PhotoPicker";
import { inputClass, primaryButton } from "./ui";

type Initial = {
  accountType?: AccountType;
  handle?: string;
  displayName?: string;
  category?: string | null;
  city?: string;
  bio?: string;
  remote?: boolean;
  avatarUrl?: string | null;
  coverUrl?: string | null;
};

export function ProfileForm({ back, initial, submitLabel }: { back: string; initial: Initial; submitLabel: string }) {
  const [type, setType] = useState<AccountType>(initial.accountType ?? "creator");
  const creator = type === "creator";
  return (
    <form action={saveProfile} className="flex flex-col gap-4">
      <input type="hidden" name="back" value={back} />
      <fieldset>
        <legend className="mb-2 text-[13px] font-semibold text-soft">Type de compte</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["creator", "Je crée"],
              ["discoverer", "Je découvre"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-surface text-sm font-semibold has-checked:border-purple has-checked:bg-purple has-checked:text-white"
            >
              <input
                type="radio"
                name="account_type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <PhotoPicker name="avatar" label="Photo de profil" shape="round" initialUrl={initial.avatarUrl ?? null} />
      {creator && (
        <PhotoPicker name="cover" label="Photo de couverture (en haut de ton profil)" shape="cover" initialUrl={initial.coverUrl ?? null} />
      )}

      <Field label={creator ? "Nom de scène ou de structure" : "Ton prénom ou pseudo"} name="display_name" defaultValue={initial.displayName} required />
      <Field label="Identifiant (pour ton lien utuzic.fr/c/…)" name="handle" defaultValue={initial.handle} required pattern="[a-z0-9-]{2,40}" placeholder="ex. nyla-k" />

      {creator && (
        <label className="flex flex-col gap-1.5 text-xs text-soft">
          Catégorie
          <select name="category" defaultValue={initial.category ?? ""} required className={inputClass}>
            <option value="" disabled>Choisis</option>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>
      )}

      <Field label="Ville" name="city" defaultValue={initial.city} placeholder="ex. Guéret" />

      {creator && (
        <>
          <label className="flex flex-col gap-1.5 text-xs text-soft">
            Présentation
            <textarea name="bio" rows={4} maxLength={600} defaultValue={initial.bio} className={inputClass} placeholder="Ton style, ton matériel, ce que tu proposes…" />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" name="remote" defaultChecked={initial.remote} className="size-5 accent-purple" />
            Je travaille aussi à distance
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-soft">
            Tu es professionnel ? Ton numéro SIRET (facultatif)
            <input name="siret" inputMode="numeric" autoComplete="off" maxLength={17} placeholder="14 chiffres" className={inputClass} />
            <span className="text-mute">
              On le vérifie, puis le badge Pro s&apos;affiche sur ton profil. Sans SIRET, tu restes « Particulier » : tu peux quand même vendre et être réservé.
            </span>
          </label>
        </>
      )}

      <button type="submit" className={primaryButton}>{submitLabel}</button>
    </form>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-soft">
      {label}
      <input {...props} className={inputClass} />
    </label>
  );
}
