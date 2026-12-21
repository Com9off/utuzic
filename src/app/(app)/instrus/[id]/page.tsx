import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buyBeat } from "@/app/actions";
import { Player } from "@/components/Player";
import { BackLink, ErrorNote, Loading } from "@/components/ui";
import { isStripeConfigured } from "@/lib/config";
import { getBeat, getFeeRate } from "@/lib/data";
import { euros, feeFor, feeLabel } from "@/lib/money";

export default function BeatPage(props: PageProps<"/instrus/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <BeatDetail params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function BeatDetail({
  params,
  searchParams,
}: {
  params: PageProps<"/instrus/[id]">["params"];
  searchParams: PageProps<"/instrus/[id]">["searchParams"];
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [beat, feeRate] = await Promise.all([getBeat(id), getFeeRate()]);
  if (!beat) notFound();
  const options = [
    {
      key: "lease",
      label: "Location",
      price: beat.leaseCents,
      text: "Fichier MP3 + WAV. Tu peux sortir ton son en streaming et en clip, en créditant le beatmaker. L'instru reste en vente pour d'autres artistes.",
      disabled: false,
    },
    {
      key: "exclusive",
      label: "Exclusif",
      price: beat.exclusiveCents,
      text: beat.exclusiveSold
        ? "Déjà vendue en exclusif."
        : "Fichier WAV + pistes séparées. L'instru est retirée de la boutique : elle est à toi seul.",
      disabled: beat.exclusiveSold,
    },
  ];
  return (
    <form action={buyBeat} className="flex flex-col gap-5">
      <title>{`${beat.title} · Instrus UTUZIC`}</title>
      <input type="hidden" name="beat_id" value={beat.id} />
      <BackLink href="/instrus">Boutique d&apos;instrus</BackLink>
      <div>
        <h1 className="font-display text-2xl font-bold">{beat.title}</h1>
        <p className="text-sm text-soft">
          par <a href={`/c/${beat.creatorHandle}`} className="text-neon">{beat.creatorName}</a> · {beat.genre} · {beat.bpm} BPM · {beat.musicalKey}
        </p>
      </div>
      <Player id={beat.id} title="Écouter l'extrait" genre={null} src={beat.previewUrl} />
      <p className="-mt-3 text-xs text-mute">L&apos;extrait contient un petit carillon en filigrane, absent du fichier acheté.</p>
      <ErrorNote message={sp.erreur} />

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2 font-display text-lg font-bold">Choisis ta licence</legend>
        {options.map((o) => (
          <label
            key={o.key}
            className={`flex cursor-pointer flex-col gap-1 rounded-2xl border border-line-strong bg-surface p-4 has-checked:border-purple has-checked:bg-purple/20 ${
              o.disabled ? "cursor-not-allowed opacity-50" : ""
            }`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="license" value={o.key} defaultChecked={o.key === "lease"} disabled={o.disabled} className="size-4 accent-purple" />
                {o.label}
              </span>
              <span className="font-bold">{euros(o.price)}</span>
            </span>
            <span className="text-[13px] leading-snug text-soft">{o.text}</span>
            {!o.disabled && <span className="text-xs text-mute">+ {euros(feeFor(o.price, feeRate))} de frais de service ({feeLabel(feeRate)})</span>}
          </label>
        ))}
      </fieldset>

      <button type="submit" className="grad-red min-h-13 rounded-2xl text-base font-bold text-white">
        {isStripeConfigured ? "Payer et télécharger" : "Acheter et télécharger"}
      </button>
      <p className="text-xs leading-relaxed text-mute">
        Paiement sécurisé. Le beatmaker reçoit sa part dès le paiement, et ton téléchargement reste disponible dans « Mes réservations et achats ».
      </p>
    </form>
  );
}
