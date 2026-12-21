"use client";

import { useState } from "react";
import { createBooking } from "@/app/actions";
import { euros, feeFor, feeLabel } from "@/lib/money";
import { inputClass } from "./ui";

export type Day = { key: string; weekday: string; date: string; slots: { value: string; label: string; taken: boolean }[] };

type Props = {
  serviceId: string;
  serviceTitle: string;
  unit: string | null;
  priceCents: number;
  hourly: boolean;
  remoteOk: boolean;
  creatorName: string;
  city: string;
  days: Day[];
  payLabel: string;
  feeRate: number;
};

export function BookingForm(p: Props) {
  const firstOpen = p.days.findIndex((d) => d.slots.some((s) => !s.taken));
  const [dayIdx, setDayIdx] = useState(Math.max(0, firstOpen));
  const [slot, setSlot] = useState<string | null>(null);
  const [hours, setHours] = useState(p.hourly ? 2 : 1);
  const [mode, setMode] = useState<"remote" | "onsite">(p.remoteOk ? "remote" : "onsite");
  const price = p.priceCents * hours;
  const fee = feeFor(price, p.feeRate);
  const day = p.days[dayIdx];

  return (
    <form action={createBooking} className="flex flex-col gap-5">
      <input type="hidden" name="service_id" value={p.serviceId} />
      <input type="hidden" name="scheduled_at" value={slot ?? ""} />

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2 text-[13px] font-semibold text-soft">Quel jour ?</legend>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {p.days.map((d, i) => {
            const free = d.slots.filter((s) => !s.taken).length;
            const active = i === dayIdx;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  setDayIdx(i);
                  setSlot(null);
                }}
                aria-pressed={active}
                disabled={free === 0}
                className={`flex min-h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border text-center disabled:opacity-40 ${
                  active ? "border-purple bg-purple text-white" : "border-line-strong bg-surface"
                }`}
              >
                <span className="text-[11px] uppercase">{d.weekday}</span>
                <span className="font-display text-lg font-bold leading-tight">{d.date}</span>
                <span className={`text-[10px] ${active ? "text-white" : "text-mute"}`}>{free ? `${free} libres` : "complet"}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-[13px] font-semibold text-soft">À quelle heure ?</legend>
        <div className="grid grid-cols-3 gap-2">
          {day?.slots.map((s) => (
            <button
              key={s.value}
              type="button"
              disabled={s.taken}
              onClick={() => setSlot(s.value)}
              aria-pressed={slot === s.value}
              className={`min-h-11 rounded-xl border text-sm font-semibold disabled:border-line disabled:text-mute disabled:line-through ${
                slot === s.value ? "border-purple bg-purple text-white" : "border-line-strong bg-surface"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-mute">Les créneaux barrés sont déjà réservés.</p>
      </fieldset>

      {p.hourly && (
        <label className="flex items-center justify-between gap-3 text-[13px] font-semibold text-soft">
          Combien d&apos;heures ?
          <select name="hours" value={hours} onChange={(e) => setHours(Number(e.target.value))} className={`${inputClass} w-28`}>
            {[1, 2, 3, 4, 5, 6, 8].map((h) => (
              <option key={h} value={h}>{h} h</option>
            ))}
          </select>
        </label>
      )}

      <fieldset>
        <legend className="mb-2 text-[13px] font-semibold text-soft">Comment ?</legend>
        <div className="grid grid-cols-2 gap-2">
          {p.remoteOk && (
            <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-surface text-[13px] font-semibold has-checked:border-purple has-checked:bg-purple has-checked:text-white">
              <input type="radio" name="mode" value="remote" checked={mode === "remote"} onChange={() => setMode("remote")} className="sr-only" />À distance
            </label>
          )}
          <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-surface px-2 text-center text-[13px] font-semibold has-checked:border-purple has-checked:bg-purple has-checked:text-white">
            <input type="radio" name="mode" value="onsite" checked={mode === "onsite"} onChange={() => setMode("onsite")} className="sr-only" />
            Sur place, {p.city}
          </label>
        </div>
      </fieldset>

      {mode === "remote" && (
        <label className="flex flex-col gap-2 text-[13px] font-semibold text-soft">
          Lien vers tes fichiers (facultatif)
          <input
            type="url"
            name="brief_link"
            inputMode="url"
            pattern="https://.*"
            placeholder="https://… (Drive, WeTransfer, Dropbox)"
            className={inputClass}
          />
          <span className="text-xs font-normal leading-relaxed text-mute">
            Pistes, voix, instru, références : mets-les dans un dossier partagé et colle le lien. Tu pourras aussi l&apos;envoyer après, dans la commande.
          </span>
        </label>
      )}

      <label className="flex flex-col gap-2 text-[13px] font-semibold text-soft">
        Un mot pour {p.creatorName} (facultatif)
        <textarea name="note" rows={3} maxLength={1000} className={inputClass} placeholder="Ton projet, tes références, le style recherché…" />
      </label>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-soft">{p.hourly ? `${euros(p.priceCents)} × ${hours} h` : p.serviceTitle}</span>
          <span>{euros(price)}</span>
        </div>
        <div className="flex justify-between gap-3"><span className="text-soft">Frais de service UTUZIC ({feeLabel(p.feeRate)})</span><span className="shrink-0">{euros(fee)}</span></div>
        <div className="h-px bg-line" />
        <div className="flex justify-between text-base font-bold"><span>Total</span><span className="text-neon">{euros(price + fee)}</span></div>
        <p className="text-xs leading-relaxed text-mute">
          Paiement sécurisé. L&apos;argent reste bloqué et n&apos;est versé au créateur que quand tu valides le rendu (ou 72 h après la livraison sans réponse). Pas de réponse du créateur sous 48 h : tu es remboursé.
        </p>
      </div>

      <button type="submit" disabled={!slot} className="grad-red min-h-13 rounded-2xl text-base font-bold text-white disabled:opacity-50">
        {slot ? `${p.payLabel} ${euros(price + fee)}` : "Choisis un créneau"}
      </button>
    </form>
  );
}
