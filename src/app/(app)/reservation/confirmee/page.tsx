import Link from "next/link";
import { Suspense } from "react";
import { Loading, primaryButton } from "@/components/ui";
import { getFeeRate, getService } from "@/lib/data";
import { SaveDemoOrder, type DemoOrder } from "@/components/demo-orders";
import { feeFor, shortDate } from "@/lib/money";
import { cleanLink } from "@/lib/order-flow";

export default function ConfirmedPage(props: PageProps<"/reservation/confirmee">) {
  return (
    <Suspense fallback={<Loading />}>
      <Confirmed searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Confirmed({ searchParams }: { searchParams: PageProps<"/reservation/confirmee">["searchParams"] }) {
  const sp = await searchParams;
  let detail = "Le créateur a reçu ta demande. Suis ta commande, échange les fichiers et valide le rendu depuis « Réservations ».";
  let order: Omit<DemoOrder, "createdAt"> | null = null;
  if (sp.demo === "1" && typeof sp.service === "string") {
    const found = await getService(sp.service);
    if (found && typeof sp.date === "string") {
      const hours = Math.max(1, Number(sp.hours) || 1);
      const price = found.service.priceCents * hours;
      const mode = sp.mode === "remote" ? "remote" : "onsite";
      const fee = feeFor(price, await getFeeRate());
      detail = `${found.service.title}${hours > 1 ? ` (${hours} h)` : ""} avec ${found.creator.displayName}, ${shortDate(sp.date)}, ${
        mode === "remote" ? "à distance" : "sur place"
      }. En mode démo, aucun paiement n'est fait.`;
      order = {
        id: `b-${found.service.id}-${Date.parse(sp.date)}`,
        type: "booking",
        title: found.service.title,
        otherName: found.creator.displayName,
        otherHandle: found.creator.handle,
        when: sp.date,
        mode,
        hours,
        totalCents: price + fee,
        priceCents: price,
        feeCents: fee,
        note: typeof sp.note === "string" ? sp.note.slice(0, 1000) : null,
        briefLink: typeof sp.lien === "string" ? cleanLink(sp.lien) : null,
      };
    }
  }
  return (
    <div className="flex flex-col items-start gap-4 pt-16">
      <title>Réservation envoyée · UTUZIC</title>
      {order && <SaveDemoOrder order={order} />}
      <span className="grad-blue flex size-16 items-center justify-center rounded-full">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
      </span>
      <h1 className="font-display text-3xl font-bold">C&apos;est réservé.</h1>
      <p className="leading-relaxed text-soft">{detail}</p>
      <Link href="/profil/reservations" className={primaryButton}>Voir mes réservations</Link>
      <Link href="/messages" className="min-h-11 text-sm text-soft">Ouvrir mes messages</Link>
      <Link href="/accueil" className="min-h-11 text-sm text-soft">Retour à l&apos;accueil</Link>
    </div>
  );
}
