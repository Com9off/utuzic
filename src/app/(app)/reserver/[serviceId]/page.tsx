import { notFound } from "next/navigation";
import { Suspense } from "react";
import { createBooking } from "@/app/actions";
import { BackLink, ErrorNote, Loading, inputClass } from "@/components/ui";
import { isStripeConfigured } from "@/lib/config";
import { getService } from "@/lib/data";
import { euros, feeFor } from "@/lib/money";

export default function BookPage(props: PageProps<"/reserver/[serviceId]">) {
  return (
    <Suspense fallback={<Loading />}>
      <BookForm params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function BookForm({
  params,
  searchParams,
}: {
  params: PageProps<"/reserver/[serviceId]">["params"];
  searchParams: PageProps<"/reserver/[serviceId]">["searchParams"];
}) {
  const [{ serviceId }, sp] = await Promise.all([params, searchParams]);
  const found = await getService(serviceId);
  if (!found) notFound();
  const { service, creator } = found;
  const fee = feeFor(service.priceCents);
  const total = service.priceCents + fee;

  return (
    <form action={createBooking} className="flex flex-col gap-5">
      <title>Réserver · UTUZIC</title>
      <input type="hidden" name="service_id" value={service.id} />
      <BackLink href={`/c/${creator.handle}`}>{creator.displayName}</BackLink>
      <div>
        <h1 className="font-display text-2xl font-bold">Réserver</h1>
        <p className="text-sm text-soft">
          {service.title} avec {creator.displayName}
        </p>
      </div>
      <ErrorNote message={sp.erreur} />

      <label className="flex flex-col gap-2 text-[13px] font-semibold text-soft">
        Quand ?
        <input type="datetime-local" name="scheduled_at" required className={inputClass} />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-semibold text-soft">Comment ?</legend>
        <div className="grid grid-cols-2 gap-2">
          {service.remoteOk && (
            <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-surface text-[13px] font-semibold has-checked:border-purple has-checked:bg-purple has-checked:text-white">
              <input type="radio" name="mode" value="remote" defaultChecked className="sr-only" />À distance
            </label>
          )}
          <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border border-line-strong bg-surface px-2 text-center text-[13px] font-semibold has-checked:border-purple has-checked:bg-purple has-checked:text-white">
            <input type="radio" name="mode" value="onsite" defaultChecked={!service.remoteOk} className="sr-only" />
            Sur place, {creator.city}
          </label>
        </div>
      </fieldset>

      <label className="flex flex-col gap-2 text-[13px] font-semibold text-soft">
        Un mot pour {creator.displayName} (facultatif)
        <textarea name="note" rows={3} maxLength={1000} className={inputClass} placeholder="Ton projet, tes références, le style recherché…" />
      </label>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface/85 p-4 text-sm">
        <div className="flex justify-between"><span className="text-soft">Prestation</span><span>{euros(service.priceCents)}</span></div>
        <div className="flex justify-between"><span className="text-soft">Frais de service UTUZIC (12 %)</span><span>{euros(fee)}</span></div>
        <div className="h-px bg-line" />
        <div className="flex justify-between text-base font-bold"><span>Total</span><span className="text-neon">{euros(total)}</span></div>
        <p className="text-xs leading-relaxed text-mute">
          Paiement sécurisé. L&apos;argent est bloqué puis versé au créateur une fois la prestation terminée.
        </p>
      </div>

      <button type="submit" className="grad-red min-h-13 rounded-2xl text-base font-bold text-white">
        {isStripeConfigured ? `Confirmer et payer ${euros(total)}` : `Envoyer la demande (${euros(total)})`}
      </button>
    </form>
  );
}
