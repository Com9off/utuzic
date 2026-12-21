import "server-only";
import { isStripeConfigured } from "./config";
import { apply, checkAction, settle, type ActionInput, type Effect, type OrderAction } from "./order-flow";
import { stripe } from "./stripe";
import { createSupabaseAdmin, createSupabaseServer } from "./supabase/server";
import type { Order, OrderEvent } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Row = Record<string, any>;

const BOOKING_FIELDS =
  "id, status, service_title, mode, scheduled_at, price_cents, fee_cents, hours, client_id, creator_id, revisions_included, revisions_used, paid_at, delivered_at, created_at, stripe_payment_intent, transferred";

function toOrder(b: Row, events: Row[], viewerId: string, other: Row | null): Order {
  const role = b.creator_id === viewerId ? "creator" : "client";
  return {
    id: b.id,
    status: b.status,
    serviceTitle: b.service_title,
    mode: b.mode,
    scheduledAt: b.scheduled_at,
    priceCents: b.price_cents,
    feeCents: b.fee_cents,
    hours: b.hours ?? 1,
    role,
    otherName: other?.display_name ?? "Compte supprimé",
    otherHandle: other?.handle ?? "",
    otherAvatarUrl: other?.avatar_url ?? null,
    revisionsIncluded: b.revisions_included,
    revisionsUsed: b.revisions_used,
    requestedAt: b.paid_at ?? b.created_at,
    deliveredAt: b.delivered_at,
    events: events.map((e) => ({
      id: e.id,
      kind: e.kind,
      by: !e.author_id ? "system" : e.author_id === b.creator_id ? "creator" : "client",
      body: e.body,
      link: e.link,
      at: e.created_at,
    })),
  };
}

/** Une commande dont la personne est cliente ou créatrice ; les délais dépassés sont réglés au passage. */
export async function getOrder(id: string, viewerId: string): Promise<Order | null> {
  const supabase = await createSupabaseServer();
  const { data: b } = await supabase.from("bookings").select(BOOKING_FIELDS).eq("id", id).maybeSingle();
  if (!b || (b.client_id !== viewerId && b.creator_id !== viewerId) || b.status === "pending_payment") return null;
  const otherId = b.creator_id === viewerId ? b.client_id : b.creator_id;
  const [{ data: other }, { data: events }] = await Promise.all([
    supabase.from("profiles").select("handle, display_name, avatar_url").eq("id", otherId).maybeSingle(),
    supabase.from("booking_events").select("*").eq("booking_id", id).order("created_at", { ascending: true }),
  ]);
  const order = toOrder(b, events ?? [], viewerId, other);
  const due = settle(order);
  if (!due) return order;
  await persist(b, due.order, due.event, due.effect, null);
  return due.order;
}

/** Règle toutes les commandes en retard (tâche planifiée). */
export async function settleAllDue() {
  const admin = createSupabaseAdmin();
  const { data } = await admin.from("bookings").select(BOOKING_FIELDS).in("status", ["requested", "delivered"]).limit(500);
  let n = 0;
  for (const b of data ?? []) {
    const due = settle(toOrder(b, [], b.client_id, null));
    if (!due) continue;
    await persist(b, due.order, due.event, due.effect, null);
    n++;
  }
  return n;
}

/** Action d'une des deux parties. Renvoie un message d'erreur, ou null. */
export async function runOrderAction(id: string, viewerId: string, action: OrderAction, input: ActionInput): Promise<string | null> {
  const order = await getOrder(id, viewerId);
  if (!order) return "Commande introuvable.";
  const problem = checkAction(order, action, input);
  if (problem) return problem;
  const admin = createSupabaseAdmin();
  const { data: b } = await admin.from("bookings").select(BOOKING_FIELDS).eq("id", id).single();
  const result = apply(order, action, input);
  await persist(b!, result.order, result.event, result.effect, viewerId);
  return null;
}

/** Litige tranché par un admin : payer le créateur ou rembourser le client. */
export async function resolveDispute(id: string, adminId: string, outcome: "release" | "refund", note: string) {
  const admin = createSupabaseAdmin();
  const { data: b } = await admin.from("bookings").select(BOOKING_FIELDS).eq("id", id).maybeSingle();
  if (!b || b.status !== "disputed") return;
  await money(b, outcome);
  await admin.from("bookings").update({ status: outcome === "release" ? "completed" : "declined", transferred: outcome === "release" ? true : b.transferred }).eq("id", id);
  await admin.from("booking_events").insert({
    booking_id: id, author_id: adminId, kind: "resolved",
    body: `${outcome === "release" ? "Litige tranché : le créateur est payé." : "Litige tranché : le client est remboursé."}${note ? ` ${note}` : ""}`,
  });
}

async function persist(b: Row, next: Order, event: OrderEvent, effect: Effect, actorId: string | null) {
  const admin = createSupabaseAdmin();
  if (effect) await money(b, effect);
  await admin
    .from("bookings")
    .update({
      status: next.status,
      delivered_at: next.deliveredAt,
      revisions_used: next.revisionsUsed,
      ...(effect === "release" ? { transferred: true } : {}),
    })
    .eq("id", b.id)
    .eq("status", b.status);
  await admin.from("booking_events").insert({ booking_id: b.id, author_id: actorId, kind: event.kind, body: event.body, link: event.link });
}

/** Mouvements d'argent Stripe (rien sans Stripe configuré). */
async function money(b: Row, effect: Exclude<Effect, null>) {
  if (!isStripeConfigured || !b.stripe_payment_intent) return;
  if (effect === "refund") {
    await stripe().refunds.create({ payment_intent: b.stripe_payment_intent });
    return;
  }
  if (b.transferred) return;
  const admin = createSupabaseAdmin();
  const { data: creator } = await admin.from("profiles").select("stripe_account_id").eq("id", b.creator_id).single();
  const pi = await stripe().paymentIntents.retrieve(b.stripe_payment_intent);
  await stripe().transfers.create(
    {
      amount: b.price_cents,
      currency: "eur",
      destination: creator!.stripe_account_id,
      transfer_group: b.id,
      source_transaction: typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id,
    },
    { idempotencyKey: `release-${b.id}` },
  );
}

/** Litiges ouverts, pour l'admin. */
export async function getDisputes() {
  const admin = createSupabaseAdmin();
  const { data } = await admin
    .from("bookings")
    .select("id, service_title, price_cents, client:profiles!bookings_client_id_fkey(handle, display_name), creator:profiles!bookings_creator_id_fkey(handle, display_name)")
    .eq("status", "disputed")
    .limit(100);
  const ids = (data ?? []).map((d) => d.id);
  const { data: events } = ids.length
    ? await admin.from("booking_events").select("booking_id, body, link, created_at").eq("kind", "dispute").in("booking_id", ids)
    : { data: [] as Row[] };
  return (data ?? []).map((d: Row) => ({
    id: d.id as string,
    title: d.service_title as string,
    priceCents: d.price_cents as number,
    client: d.client?.display_name as string,
    creator: d.creator?.display_name as string,
    reason: ((events ?? []).filter((e) => e.booking_id === d.id).at(-1)?.body as string | undefined) ?? "",
  }));
}
