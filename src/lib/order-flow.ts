import { ACCEPT_HOURS, VALIDATE_HOURS, type BookingStatus, type Order, type OrderEvent } from "./types";

/**
 * Règles d'une commande, communes au mode démo et aux vrais comptes.
 * Demande → acceptée → livrée → validée (créateur payé). Retouches comptées, litige tranché par UTUZIC.
 */
export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending_payment: "Paiement en attente",
  requested: "Demande envoyée",
  accepted: "En cours",
  delivered: "Livrée, à valider",
  disputed: "Litige en cours",
  declined: "Refusée, remboursée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export type OrderAction = "accept" | "decline" | "deliver" | "validate" | "revision" | "dispute" | "message";
export type Effect = "refund" | "release" | null;

const HOUR = 3_600_000;

export function acceptDeadline(o: Pick<Order, "requestedAt">) {
  return new Date(new Date(o.requestedAt).getTime() + ACCEPT_HOURS * HOUR);
}

export function validateDeadline(o: Pick<Order, "deliveredAt">) {
  return o.deliveredAt ? new Date(new Date(o.deliveredAt).getTime() + VALIDATE_HOURS * HOUR) : null;
}

/** Ce que la personne peut faire maintenant sur cette commande. */
export function allowed(o: Pick<Order, "status" | "role" | "revisionsIncluded" | "revisionsUsed">): OrderAction[] {
  const creator = o.role === "creator";
  const out: OrderAction[] = [];
  if (creator && o.status === "requested") out.push("accept", "decline");
  if (creator && o.status === "accepted") out.push("deliver");
  if (!creator && o.status === "delivered") {
    out.push("validate");
    if (o.revisionsUsed < o.revisionsIncluded) out.push("revision");
  }
  if (!creator && (o.status === "delivered" || o.status === "accepted")) out.push("dispute");
  if (["requested", "accepted", "delivered", "disputed"].includes(o.status)) out.push("message");
  return out;
}

export type ActionInput = { body?: string | null; link?: string | null };

/** Vérifie un lien de fichier : https seulement. Renvoie null si vide ou invalide. */
export function cleanLink(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString().slice(0, 500) : null;
  } catch {
    return null;
  }
}

/** Erreur à montrer, ou null si l'action est possible. */
export function checkAction(o: Order, action: OrderAction, input: ActionInput): string | null {
  if (!allowed(o).includes(action)) return "Cette action n'est plus possible sur cette commande.";
  const body = (input.body ?? "").trim();
  const link = cleanLink(input.link);
  if (input.link && input.link.trim() && !link) return "Le lien doit commencer par https://";
  if (action === "deliver" && o.mode === "remote" && !link) return "Ajoute le lien de ton fichier (Drive, WeTransfer, Dropbox…).";
  if ((action === "revision" || action === "dispute") && !body) return action === "revision" ? "Dis ce qu'il faut retoucher." : "Explique le problème.";
  if (action === "message" && !body && !link) return "Écris un message ou colle un lien.";
  return null;
}

const KIND: Record<OrderAction, OrderEvent["kind"]> = {
  accept: "accepted", decline: "declined", deliver: "delivery", validate: "validated", revision: "revision", dispute: "dispute", message: "message",
};

/** Applique l'action (sans contrôle : appeler checkAction avant). */
export function apply(o: Order, action: OrderAction, input: ActionInput, now = new Date()): { order: Order; event: OrderEvent; effect: Effect } {
  const at = now.toISOString();
  const event: OrderEvent = {
    id: `e-${now.getTime()}-${action}`,
    kind: KIND[action],
    by: o.role,
    body: (input.body ?? "").trim().slice(0, 2000) || null,
    link: cleanLink(input.link),
    at,
  };
  let next: Order = o;
  let effect: Effect = null;
  if (action === "accept") next = { ...o, status: "accepted" };
  if (action === "decline") {
    next = { ...o, status: "declined" };
    effect = "refund";
  }
  if (action === "deliver") next = { ...o, status: "delivered", deliveredAt: at };
  if (action === "validate") {
    next = { ...o, status: "completed" };
    effect = "release";
  }
  if (action === "revision") next = { ...o, status: "accepted", deliveredAt: null, revisionsUsed: o.revisionsUsed + 1 };
  if (action === "dispute") next = { ...o, status: "disputed" };
  return { order: { ...next, events: [...o.events, event] }, event, effect };
}

/** Délais dépassés : demande jamais acceptée → remboursée ; livraison jamais validée → créateur payé. */
export function settle(o: Order, now = new Date()): { order: Order; event: OrderEvent; effect: Effect } | null {
  const at = now.toISOString();
  if (o.status === "requested" && now >= acceptDeadline(o)) {
    const event: OrderEvent = { id: `e-${now.getTime()}-auto`, kind: "auto_refund", by: "system", body: null, link: null, at };
    return { order: { ...o, status: "declined", events: [...o.events, event] }, event, effect: "refund" };
  }
  const due = validateDeadline(o);
  if (o.status === "delivered" && due && now >= due) {
    const event: OrderEvent = { id: `e-${now.getTime()}-auto`, kind: "auto_release", by: "system", body: null, link: null, at };
    return { order: { ...o, status: "completed", events: [...o.events, event] }, event, effect: "release" };
  }
  return null;
}
