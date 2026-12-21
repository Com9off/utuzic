import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingForm } from "@/components/BookingForm";
import { BackLink, ErrorNote, Loading } from "@/components/ui";
import { isDemo, isStripeConfigured } from "@/lib/config";
import { getFeeRate, getService, getTakenSlots } from "@/lib/data";
import { euros } from "@/lib/money";
import { buildDays } from "@/lib/slots";
import { isHourly } from "@/lib/types";

export default function BookPage(props: PageProps<"/reserver/[serviceId]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Book params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Book({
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
  const [taken, feeRate] = await Promise.all([getTakenSlots(creator.id), getFeeRate()]);
  const days = buildDays(taken, creator.id, isDemo);
  const others = creator.services.filter((s) => s.id !== service.id);

  return (
    <div className="flex flex-col gap-5">
      <title>Réserver · UTUZIC</title>
      <BackLink href={`/c/${creator.handle}`}>{creator.displayName}</BackLink>
      <div>
        <h1 className="font-display text-2xl font-bold">Réserver</h1>
        <p className="text-sm text-soft">
          {service.title} avec {creator.displayName} · {euros(service.priceCents)} {service.unit}
        </p>
      </div>
      {others.length > 0 && (
        <nav aria-label="Autres services" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {creator.services.map((s) => (
            <a
              key={s.id}
              href={`/reserver/${s.id}`}
              aria-current={s.id === service.id ? "true" : undefined}
              className={`flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold ${
                s.id === service.id ? "border-purple bg-purple text-white" : "border-line-strong bg-surface"
              }`}
            >
              {s.title}
            </a>
          ))}
        </nav>
      )}
      <ErrorNote message={sp.erreur} />
      <BookingForm
        serviceId={service.id}
        serviceTitle={service.title}
        unit={service.unit}
        priceCents={service.priceCents}
        hourly={isHourly(service)}
        remoteOk={service.remoteOk}
        creatorName={creator.displayName}
        city={creator.city}
        days={days}
        feeRate={feeRate}
        payLabel={isStripeConfigured ? "Confirmer et payer" : "Envoyer la demande"}
      />
      <p className="text-xs leading-relaxed text-mute">
        {creator.isPro
          ? `${creator.displayName} est un pro vérifié. `
          : `${creator.displayName} vend en tant que particulier : le droit de rétractation de la consommation ne s'applique pas. `}
        <a href="/cgu" className="underline underline-offset-2">Conditions de réservation</a>
      </p>
    </div>
  );
}
