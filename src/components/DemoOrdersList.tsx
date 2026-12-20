"use client";

import Link from "next/link";
import { euros, shortDate } from "@/lib/money";
import { useDemoOrders } from "./demo-orders";
import { writeDemo } from "./demo-store";

export function DemoOrdersList() {
  const orders = useDemoOrders();
  const bookings = orders.filter((o) => o.type === "booking").sort((a, b) => ((a.when ?? "") < (b.when ?? "") ? -1 : 1));
  const beats = orders.filter((o) => o.type === "beat");

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-bold">Mes séances et prestations</h2>
        {bookings.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-mute">
            Aucune réservation. Ouvre un profil de studio ou de beatmaker et appuie sur « Réserver une séance ».
          </p>
        )}
        {bookings.map((o) => (
          <article key={o.id} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-semibold">{o.title}{o.hours && o.hours > 1 ? ` · ${o.hours} h` : ""}</span>
              <span className="text-xs text-neon">Demande envoyée</span>
            </div>
            <p className="text-soft">
              Avec <Link href={`/c/${o.otherHandle}`} className="text-ink underline-offset-4 hover:underline">{o.otherName}</Link>
              {o.when && ` · ${shortDate(o.when)}`} · {o.mode === "remote" ? "à distance" : "sur place"}
            </p>
            <p className="text-soft">Total {euros(o.totalCents)}</p>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-bold">Mes instrus achetées</h2>
        {beats.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-mute">
            Aucune instru pour l&apos;instant. Fais un tour dans la <Link href="/instrus" className="text-neon">boutique</Link>.
          </p>
        )}
        {beats.map((o) => (
          <article key={o.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{o.title}</p>
              <p className="text-soft">
                {o.otherName} · {o.license === "exclusive" ? "exclusif" : "location"} · {euros(o.totalCents)}
              </p>
            </div>
            {o.downloadUrl && (
              <a href={o.downloadUrl} download className="grad-blue inline-flex min-h-10 items-center rounded-xl px-3.5 text-[13px] font-semibold text-white">
                Télécharger
              </a>
            )}
          </article>
        ))}
      </section>

      {orders.length > 0 && (
        <button type="button" onClick={() => writeDemo("orders", [])} className="min-h-11 self-start text-sm text-mute underline-offset-4 hover:underline">
          Vider la démo
        </button>
      )}
    </div>
  );
}
