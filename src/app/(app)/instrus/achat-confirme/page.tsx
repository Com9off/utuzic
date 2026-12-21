import Link from "next/link";
import { Suspense } from "react";
import { SaveDemoOrder } from "@/components/demo-orders";
import { Loading, primaryButton, secondaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getBeat, getFeeRate } from "@/lib/data";
import { euros, feeFor } from "@/lib/money";

export default function BeatBoughtPage(props: PageProps<"/instrus/achat-confirme">) {
  return (
    <Suspense fallback={<Loading />}>
      <Bought searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Bought({ searchParams }: { searchParams: PageProps<"/instrus/achat-confirme">["searchParams"] }) {
  const sp = await searchParams;
  const license = sp.license === "exclusive" ? "exclusive" : "lease";
  const beat = isDemo && typeof sp.beat === "string" ? await getBeat(sp.beat) : null;
  const feeRate = await getFeeRate();
  const price = beat ? (license === "exclusive" ? beat.exclusiveCents : beat.leaseCents) : 0;
  const download = isDemo ? beat?.previewUrl : typeof sp.id === "string" ? `/api/instrus/${sp.id}` : null;

  return (
    <div className="flex flex-col items-start gap-4 pt-12">
      <title>Instru achetée · UTUZIC</title>
      {beat && (
        <SaveDemoOrder
          order={{
            id: `beat-${beat.id}-${license}`,
            type: "beat",
            title: `Instru « ${beat.title} »`,
            otherName: beat.creatorName,
            otherHandle: beat.creatorHandle,
            license,
            totalCents: price + feeFor(price, feeRate),
            downloadUrl: beat.previewUrl,
          }}
        />
      )}
      <span className="grad-blue flex size-16 items-center justify-center rounded-full">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
        </svg>
      </span>
      <h1 className="font-display text-3xl font-bold">L&apos;instru est à toi.</h1>
      <p className="leading-relaxed text-soft">
        {beat
          ? `« ${beat.title} » de ${beat.creatorName}, en ${license === "exclusive" ? "exclusif" : "location"}, pour ${euros(price + feeFor(price, feeRate))}. En mode démo, aucun paiement n'est fait et le fichier est l'extrait.`
          : "Paiement reçu. Tu peux télécharger le fichier complet, il reste aussi disponible dans tes achats."}
      </p>
      {download && (
        <a href={download} download className={primaryButton}>Télécharger l&apos;instru</a>
      )}
      <p className="text-[13px] text-soft">
        Quand tu publies ton son, crédite le beatmaker en « Prod » : la publication apparaîtra aussi sur son profil.
      </p>
      <Link href="/profil/reservations" className={secondaryButton}>Mes réservations et achats</Link>
    </div>
  );
}
