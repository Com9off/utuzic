import Link from "next/link";
import { Suspense } from "react";
import { Loading, primaryButton } from "@/components/ui";
import { getService } from "@/lib/data";
import { shortDate } from "@/lib/money";

export default function ConfirmedPage(props: PageProps<"/reservation/confirmee">) {
  return (
    <Suspense fallback={<Loading />}>
      <Confirmed searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Confirmed({ searchParams }: { searchParams: PageProps<"/reservation/confirmee">["searchParams"] }) {
  const sp = await searchParams;
  let detail = "Le créateur a reçu ta demande. Tu peux échanger les fichiers et les détails dans la messagerie.";
  if (sp.demo === "1" && typeof sp.service === "string") {
    const found = await getService(sp.service);
    if (found && typeof sp.date === "string") {
      detail = `${found.service.title} avec ${found.creator.displayName}, ${shortDate(sp.date)}, ${
        sp.mode === "remote" ? "à distance" : "sur place"
      }. En mode démo, aucun paiement n'est fait.`;
    }
  }
  return (
    <div className="flex flex-col items-start gap-4 pt-16">
      <title>Réservation envoyée · UTUZIC</title>
      <span className="grad-blue flex size-16 items-center justify-center rounded-full">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
      </span>
      <h1 className="font-display text-3xl font-bold">C&apos;est réservé.</h1>
      <p className="leading-relaxed text-soft">{detail}</p>
      <Link href="/messages" className={primaryButton}>Ouvrir mes messages</Link>
      <Link href="/decouvrir" className="min-h-11 text-sm text-soft">Retour à la découverte</Link>
    </div>
  );
}
