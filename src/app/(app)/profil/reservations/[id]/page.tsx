import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { orderAction } from "@/app/actions";
import { DemoOrderRoom } from "@/components/DemoOrderRoom";
import { OrderRoom } from "@/components/OrderRoom";
import { BackLink, Loading } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getViewer } from "@/lib/data";
import { DEMO_CREATORS } from "@/lib/demo-data";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Ma commande" };

export default function OrderPage(props: PageProps<"/profil/reservations/[id]">) {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/profil/reservations">Réservations</BackLink>
      <Suspense fallback={<Loading />}>
        <Room {...props} />
      </Suspense>
    </div>
  );
}

async function Room({ params, searchParams }: PageProps<"/profil/reservations/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (isDemo) {
    const avatars = Object.fromEntries(DEMO_CREATORS.map((c) => [c.handle, c.avatarUrl]));
    return <DemoOrderRoom id={decodeURIComponent(id)} avatars={avatars} />;
  }
  const viewer = await getViewer();
  if (!viewer) redirect("/connexion");
  const order = await getOrder(id, viewer.id);
  if (!order) notFound();
  return <OrderRoom order={order} serverAction={orderAction} error={typeof sp.erreur === "string" ? sp.erreur : null} />;
}
