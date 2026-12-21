import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { updateBooking } from "@/app/actions";
import { DemoOrdersList } from "@/components/DemoOrdersList";
import { InboxTabs } from "@/components/InboxTabs";
import { ErrorNote, Loading } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getBookings, getPurchases, getViewer } from "@/lib/data";
import { euros, shortDate } from "@/lib/money";
import type { BookingStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Mes réservations et achats" };

const STATUS: Record<BookingStatus, string> = {
  pending_payment: "Paiement en attente",
  requested: "Demande reçue",
  accepted: "Acceptée",
  declined: "Refusée, remboursée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export default function BookingsPage(props: PageProps<"/profil/reservations">) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-bold">Réservations et achats</h1>
      <InboxTabs active="/profil/reservations" />
      <Suspense fallback={<Loading />}>
        <Bookings searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Bookings({ searchParams }: { searchParams: PageProps<"/profil/reservations">["searchParams"] }) {
  if (isDemo) return <DemoOrdersList />;
  const [viewer, sp] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) redirect("/connexion");
  const [bookings, purchases] = await Promise.all([getBookings(viewer.id), getPurchases(viewer.id)]);

  return (
    <div className="flex flex-col gap-4">
      <ErrorNote message={sp.erreur} />
      {bookings.length === 0 && <p className="text-sm text-soft">Aucune réservation pour l&apos;instant.</p>}
      <ul className="flex flex-col gap-3">
        {bookings.map((b) => (
          <li key={b.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-semibold">{b.serviceTitle}</span>
              <span className="text-xs text-neon">{STATUS[b.status]}</span>
            </div>
            <p className="text-soft">
              {b.role === "creator" ? "Client : " : "Avec "}
              <Link href={`/c/${b.otherHandle}`} className="underline-offset-4 hover:underline">{b.otherName}</Link>
              {" · "}
              {shortDate(b.scheduledAt)} · {b.mode === "remote" ? "à distance" : "sur place"}
            </p>
            <p className="text-soft">
              {b.role === "creator"
                ? `Tu reçois ${euros(b.priceCents)}`
                : `Payé ${euros(b.priceCents + b.feeCents)}`}
            </p>
            {b.role === "creator" && (b.status === "requested" || b.status === "accepted") && (
              <form action={updateBooking} className="flex gap-2">
                <input type="hidden" name="id" value={b.id} />
                {b.status === "requested" && (
                  <button name="action" value="accept" className="grad-blue min-h-10 flex-1 rounded-xl font-semibold text-white">Accepter</button>
                )}
                {b.status === "accepted" && (
                  <button name="action" value="complete" className="grad-blue min-h-10 flex-1 rounded-xl font-semibold text-white">Prestation terminée</button>
                )}
                <button name="action" value="decline" className="min-h-10 flex-1 rounded-xl border border-line-strong">Refuser</button>
              </form>
            )}
          </li>
        ))}
      </ul>
      <h2 className="mt-2 font-display text-lg font-bold">Mes instrus achetées</h2>
      {purchases.length === 0 && <p className="text-sm text-soft">Aucune instru achetée pour l&apos;instant.</p>}
      <ul className="flex flex-col gap-3">
        {purchases.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{p.beat.title}</span>
              <span className="text-soft">
                {p.beat.creatorName} · {p.license === "exclusive" ? "exclusif" : "location"} · {euros(p.priceCents + p.feeCents)}
              </span>
            </span>
            <a href={`/api/instrus/${p.id}`} className="grad-blue inline-flex min-h-10 items-center rounded-xl px-3.5 text-[13px] font-semibold text-white">
              Télécharger
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
