"use client";

import Link from "next/link";
import { apply, checkAction, settle, type ActionInput, type OrderAction } from "@/lib/order-flow";
import type { Order } from "@/lib/types";
import { useDemoOrders, type DemoOrder } from "./demo-orders";
import { readDemo, useDemo, writeDemo } from "./demo-store";
import { OrderRoom } from "./OrderRoom";

/** En démo, chaque commande est gardée dans ce navigateur, avec le nom des deux côtés pour pouvoir changer de rôle. */
export type DemoRoom = Order & { creatorName: string; creatorHandle: string };

const NO_ROOMS: Record<string, DemoRoom> = {};
export const DEMO_EXAMPLE_ID = "exemple-mix";
const HOUR = 3_600_000;

/** Exemple prêt à jouer : un mix + master à distance chez Lenny Mix, livré, à valider. */
export function exampleRoom(now = Date.now()): DemoRoom {
  const t = (h: number) => new Date(now - h * HOUR).toISOString();
  return {
    id: DEMO_EXAMPLE_ID,
    status: "delivered",
    serviceTitle: "Mix + master",
    mode: "remote",
    scheduledAt: t(-24),
    priceCents: 8000,
    feeCents: 640,
    hours: 1,
    role: "client",
    otherName: "Lenny Mix",
    otherHandle: "lenny-mix",
    otherAvatarUrl: null,
    creatorName: "Lenny Mix",
    creatorHandle: "lenny-mix",
    revisionsIncluded: 2,
    revisionsUsed: 0,
    requestedAt: t(50),
    deliveredAt: t(5),
    events: [
      { id: "e1", kind: "brief", by: "client", at: t(50), link: "https://drive.google.com/drive/folders/exemple-pistes",
        body: "Salut ! Mon son « Creuse la nuit », 24 pistes + l'instru. Je veux une voix bien devant, un peu comme Tiakola. Références dans le dossier." },
      { id: "e2", kind: "accepted", by: "creator", at: t(48), link: null, body: null },
      { id: "e3", kind: "message", by: "creator", at: t(47), link: null, body: "Bien reçu, les prises sont propres 👌 Je te renvoie une première version demain soir." },
      // Dans la démo, la livraison mène à un vrai extrait « avant / après mix ».
      { id: "e4", kind: "delivery", by: "creator", at: t(5), link: "/demo/avant-apres-mix.mp3",
        body: "Version 1 en WAV et MP3. J'ai calmé les sifflantes et ajouté un delay sur les fins de phrases. Dis-moi !" },
    ],
  };
}

function fromBooking(o: DemoOrder): DemoRoom {
  const price = o.priceCents ?? Math.round(o.totalCents / 1.08);
  return {
    id: o.id,
    status: "requested",
    serviceTitle: o.title,
    mode: o.mode ?? "remote",
    scheduledAt: o.when ?? o.createdAt,
    priceCents: price,
    feeCents: o.feeCents ?? o.totalCents - price,
    hours: o.hours ?? 1,
    role: "client",
    otherName: o.otherName,
    otherHandle: o.otherHandle,
    otherAvatarUrl: null,
    creatorName: o.otherName,
    creatorHandle: o.otherHandle,
    revisionsIncluded: 2,
    revisionsUsed: 0,
    requestedAt: o.createdAt,
    deliveredAt: null,
    events:
      o.note || o.briefLink
        ? [{ id: "brief", kind: "brief", by: "client", at: o.createdAt, body: o.note ?? null, link: o.briefLink ?? null }]
        : [],
  };
}

export function useDemoRooms() {
  return useDemo("rooms", NO_ROOMS);
}

function view(room: DemoRoom): Order {
  return room.role === "creator"
    ? { ...room, otherName: "Toi (client, démo)", otherHandle: "tiago", otherAvatarUrl: null }
    : { ...room, otherName: room.creatorName, otherHandle: room.creatorHandle };
}

export function DemoOrderRoom({ id, avatars }: { id: string; avatars: Record<string, string | null> }) {
  const rooms = useDemoRooms();
  const orders = useDemoOrders();
  const booking = orders.find((o) => o.id === id);
  const stored = rooms[id] ?? (id === DEMO_EXAMPLE_ID ? exampleRoom() : booking ? fromBooking(booking) : null);
  if (!stored) {
    return (
      <p className="text-sm text-soft">
        Commande introuvable dans cette démo. <Link href="/profil/reservations" className="text-neon">Retour aux réservations</Link>
      </p>
    );
  }
  const due = settle(stored);
  const room: DemoRoom = due ? { ...stored, ...due.order } : stored;
  const shown = view(room);
  if (shown.role === "client") shown.otherAvatarUrl = avatars[room.creatorHandle] ?? null;

  function save(next: DemoRoom) {
    writeDemo("rooms", { ...readDemo("rooms", NO_ROOMS), [id]: next });
  }

  function onDemo(action: OrderAction, input: ActionInput) {
    const problem = checkAction(shown, action, input);
    if (problem) return problem;
    const { order } = apply(shown, action, input);
    save({ ...room, ...order, otherName: room.otherName, otherHandle: room.otherHandle, otherAvatarUrl: null, role: room.role });
    return null;
  }

  const roleSwitch = (
    <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-purple/60 p-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-neon">Démo · voir la commande comme</p>
      <div className="grid grid-cols-2 gap-2">
        {(["client", "creator"] as const).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={room.role === r}
            onClick={() => save({ ...room, role: r })}
            className={`min-h-11 rounded-xl text-sm font-semibold ${room.role === r ? "bg-purple text-white" : "border border-line-strong bg-surface"}`}
          >
            {r === "client" ? "Le client (toi)" : `Le créateur (${room.creatorName})`}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => save(id === DEMO_EXAMPLE_ID ? exampleRoom() : booking ? fromBooking(booking) : room)} className="self-start text-xs text-mute underline-offset-4 hover:underline">
        Recommencer cette commande
      </button>
    </div>
  );

  return <OrderRoom order={shown} onDemo={onDemo} roleSwitch={roleSwitch} />;
}
