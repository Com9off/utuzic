"use client";

import Link from "next/link";
import { euros, shortDate } from "@/lib/money";
import { useDemoOrders } from "./demo-orders";
import { writeDemo } from "./demo-store";
import { DEMO_EXAMPLE_ID, exampleRoom, useDemoRooms } from "./DemoOrderRoom";
import { STATUS_LABEL } from "@/lib/order-flow";

export function DemoOrdersList() {
  const orders = useDemoOrders();
  const rooms = useDemoRooms();
  const example = rooms[DEMO_EXAMPLE_ID] ?? exampleRoom();
  const bookings = orders.filter((o) => o.type === "booking").sort((a, b) => ((a.when ?? "") < (b.when ?? "") ? -1 : 1));
  const beats = orders.filter((o) => o.type === "beat");

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-bold">Mes séances et prestations</h2>
        <Link href={`/profil/reservations/${DEMO_EXAMPLE_ID}`} className="flex flex-col gap-1.5 rounded-2xl border border-purple/60 bg-surface/85 p-4 text-sm">
          <span className="flex justify-between gap-2">
            <span className="font-semibold">{example.serviceTitle} · exemple à distance</span>
            <span className="shrink-0 text-xs font-semibold text-neon">{example.role === "client" && example.status === "delivered" ? "À toi de valider" : STATUS_LABEL[example.status]}</span>
          </span>
          <span className="text-soft">Avec {example.creatorName} · fichiers par lien, 2 retouches incluses</span>
          <span className="flex justify-between text-soft">Payé {euros(example.priceCents + example.feeCents)}<span className="font-semibold text-ink">Ouvrir ›</span></span>
        </Link>
        {bookings.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-mute">
            Pour réserver toi-même, ouvre un profil de studio, de beatmaker ou d&apos;ingé son et appuie sur « Réserver ».
          </p>
        )}
        {bookings.map((o) => (
          <Link key={o.id} href={`/profil/reservations/${encodeURIComponent(o.id)}`} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-semibold">{o.title}{o.hours && o.hours > 1 ? ` · ${o.hours} h` : ""}</span>
              <span className="shrink-0 text-xs text-neon">{STATUS_LABEL[rooms[o.id]?.status ?? "requested"]}</span>
            </div>
            <p className="text-soft">
              Avec <Link href={`/c/${o.otherHandle}`} className="text-ink underline-offset-4 hover:underline">{o.otherName}</Link>
              {o.when && ` · ${shortDate(o.when)}`} · {o.mode === "remote" ? "à distance" : "sur place"}
            </p>
            <p className="flex justify-between text-soft">Total {euros(o.totalCents)}<span className="font-semibold text-ink">Ouvrir ›</span></p>
          </Link>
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
        <button type="button" onClick={() => { writeDemo("orders", []); writeDemo("rooms", {}); }} className="min-h-11 self-start text-sm text-mute underline-offset-4 hover:underline">
          Vider la démo
        </button>
      )}
    </div>
  );
}
