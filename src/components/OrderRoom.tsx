"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { euros, shortDate } from "@/lib/money";
import { acceptDeadline, allowed, STATUS_LABEL, validateDeadline, type ActionInput, type OrderAction } from "@/lib/order-flow";
import type { Order, OrderEvent } from "@/lib/types";
import { Avatar } from "./Avatar";
import { inputClass } from "./ui";

type Props = {
  order: Order;
  /** Vrais comptes : l'action serveur. */
  serverAction?: (form: FormData) => void | Promise<void>;
  /** Démo : l'action est jouée dans le navigateur ; renvoie une erreur ou null. */
  onDemo?: (action: OrderAction, input: ActionInput) => string | null;
  error?: string | null;
  /** Démo : bascule client / créateur. */
  roleSwitch?: ReactNode;
};

const STEPS = [
  { key: "requested", label: "Demande" },
  { key: "accepted", label: "En cours" },
  { key: "delivered", label: "Livrée" },
  { key: "completed", label: "Validée" },
] as const;

function stepIndex(status: Order["status"]) {
  if (status === "completed") return 3;
  if (status === "delivered" || status === "disputed") return 2;
  if (status === "accepted") return 1;
  return 0;
}

export function OrderRoom({ order: o, serverAction, onDemo, error, roleSwitch }: Props) {
  const can = allowed(o);
  const creator = o.role === "creator";
  const closed = o.status === "completed" || o.status === "declined" || o.status === "cancelled";
  const step = stepIndex(o.status);
  const due = validateDeadline(o);

  const ctx = { id: o.id, serverAction, onDemo };

  const todo = (() => {
    if (o.status === "requested")
      return creator
        ? `Accepte ou refuse avant le ${shortDate(acceptDeadline(o).toISOString())}. Sans réponse, le client est remboursé.`
        : `Le créateur a jusqu'au ${shortDate(acceptDeadline(o).toISOString())} pour accepter. Sinon, tu es remboursé automatiquement.`;
    if (o.status === "accepted")
      return creator
        ? o.mode === "remote"
          ? "Quand c'est prêt, colle le lien de ton fichier et appuie sur « Livrer »."
          : "Après la séance, appuie sur « Séance faite » pour que le client valide."
        : "Le créateur travaille sur ta commande. Tu peux lui écrire ici.";
    if (o.status === "delivered" && due)
      return creator
        ? `Le client a jusqu'au ${shortDate(due.toISOString())} pour valider. Sans réponse, tu es payé automatiquement.`
        : `Écoute la livraison, puis valide ou demande une retouche avant le ${shortDate(due.toISOString())}. Sans réponse, le créateur est payé automatiquement.`;
    if (o.status === "disputed") return "L'équipe UTUZIC regarde le litige. L'argent reste bloqué jusqu'à sa décision.";
    if (o.status === "completed") return creator ? "Commande terminée : ton paiement est envoyé sur ton compte." : "Commande terminée. Pense à laisser un avis au créateur.";
    if (o.status === "declined") return creator ? "Commande annulée, le client a été remboursé." : "Commande annulée : tu as été remboursé.";
    return null;
  })();

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/85 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold leading-tight">{o.serviceTitle}</h1>
            <p className="mt-0.5 text-[13px] text-soft">
              {o.mode === "remote" ? "À distance" : "Sur place"}
              {o.hours > 1 ? ` · ${o.hours} h` : ""} · {creator ? `tu reçois ${euros(o.priceCents)}` : `payé ${euros(o.priceCents + o.feeCents)}`}
            </p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${o.status === "disputed" ? "bg-blood text-white" : "bg-purple/20 text-neon"}`}>
            {STATUS_LABEL[o.status]}
          </span>
        </div>
        <Link href={`/c/${o.otherHandle}`} className="flex items-center gap-2.5 text-sm">
          <Avatar name={o.otherName} url={o.otherAvatarUrl} size={32} />
          <span>
            <span className="text-soft">{creator ? "Client : " : "Avec "}</span>
            <span className="font-semibold">{o.otherName}</span>
          </span>
        </Link>
        {o.status !== "declined" && o.status !== "cancelled" && (
          <ol className="grid grid-cols-4 gap-1" aria-label="Étapes de la commande">
            {STEPS.map((s, i) => (
              <li key={s.key} className="flex flex-col gap-1">
                <span className={`h-1.5 rounded-full ${i <= step ? "grad-blue" : "bg-line"}`} />
                <span className={`text-[11px] ${i <= step ? "font-semibold text-ink" : "text-mute"}`}>{s.label}</span>
              </li>
            ))}
          </ol>
        )}
        <p className="text-[12px] text-mute">
          Retouches : {o.revisionsUsed} sur {o.revisionsIncluded} incluses · {o.mode === "remote" ? "rendu prévu" : "séance"} le {shortDate(o.scheduledAt)}
        </p>
      </section>

      {roleSwitch}

      {todo && (
        <p className={`rounded-2xl p-3.5 text-[13px] leading-relaxed ${closed ? "bg-surface-2 text-soft" : "border border-purple/50 bg-purple/10 text-ink"}`}>
          {todo}
        </p>
      )}
      {error && <p role="alert" className="rounded-2xl bg-blood/15 p-3 text-sm text-ink">{error}</p>}

      {/* Actions principales */}
      {can.includes("accept") && (
        <div className="grid grid-cols-2 gap-2">
          <ActionForm {...ctx} action="accept"><button className="grad-blue min-h-12 w-full rounded-2xl font-bold text-white">Accepter</button></ActionForm>
          <ActionForm {...ctx} action="decline"><button className="min-h-12 w-full rounded-2xl border border-line-strong font-semibold">Refuser</button></ActionForm>
        </div>
      )}
      {can.includes("deliver") && (
        <ActionForm {...ctx} action="deliver" className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/85 p-4">
          <p className="text-sm font-semibold">{o.mode === "remote" ? "Livrer la commande" : "La séance est faite ?"}</p>
          {o.mode === "remote" && <input name="link" type="url" inputMode="url" required placeholder="https://… lien du fichier" className={inputClass} />}
          <textarea name="body" rows={2} maxLength={2000} placeholder="Un mot pour le client (facultatif)" className={inputClass} />
          <button className="grad-blue min-h-12 rounded-2xl font-bold text-white">{o.mode === "remote" ? "Livrer" : "Séance faite"}</button>
        </ActionForm>
      )}
      {can.includes("validate") && (
        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/85 p-4">
          <ActionForm {...ctx} action="validate">
            <button className="grad-blue min-h-12 w-full rounded-2xl font-bold text-white">C&apos;est validé, payer le créateur</button>
          </ActionForm>
          {can.includes("revision") ? (
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center rounded-2xl border border-line-strong text-sm font-semibold">
                Demander une retouche ({o.revisionsIncluded - o.revisionsUsed} restante{o.revisionsIncluded - o.revisionsUsed > 1 ? "s" : ""})
              </summary>
              <ActionForm {...ctx} action="revision" className="mt-2 flex flex-col gap-2">
                <textarea name="body" rows={3} required maxLength={2000} placeholder="Ce qu'il faut changer : la voix plus en avant, moins de reverb au refrain…" className={inputClass} />
                <button className="min-h-11 rounded-2xl bg-ink font-semibold text-night">Envoyer la demande de retouche</button>
              </ActionForm>
            </details>
          ) : (
            <p className="text-center text-xs text-mute">Les retouches incluses sont utilisées.</p>
          )}
        </div>
      )}

      {/* Le fil */}
      <section aria-label="Échanges" className="flex flex-col gap-2.5">
        <h2 className="font-display text-lg font-bold">Échanges et fichiers</h2>
        {o.events.length === 0 && <p className="text-sm text-mute">Pas encore de message.</p>}
        <ol className="flex flex-col gap-2.5">
          {o.events.map((e) => (
            <EventItem key={e.id} e={e} mine={e.by === o.role} otherName={o.otherName} />
          ))}
        </ol>
      </section>

      {can.includes("message") && (
        <ActionForm {...ctx} action="message" className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/85 p-3">
          <textarea name="body" rows={2} maxLength={2000} placeholder="Écrire un message…" className={inputClass} />
          <div className="flex gap-2">
            <input name="link" type="url" inputMode="url" placeholder="Lien de fichier (facultatif)" className={`${inputClass} min-w-0 flex-1 py-2.5 text-sm`} />
            <button className="min-h-11 shrink-0 rounded-2xl bg-ink px-4 text-sm font-bold text-night">Envoyer</button>
          </div>
          <p className="text-[11px] leading-snug text-mute">
            Les fichiers passent par un lien (Drive, WeTransfer, Dropbox). Paie toujours dans UTUZIC : en dehors, tu n&apos;es pas protégé.
          </p>
        </ActionForm>
      )}

      {can.includes("dispute") && (
        <details>
          <summary className="min-h-11 cursor-pointer list-none py-2 text-center text-sm text-mute underline-offset-4 hover:underline">Un problème avec la commande ?</summary>
          <ActionForm {...ctx} action="dispute" className="mt-1 flex flex-col gap-2 rounded-2xl border border-blood/40 p-4">
            <p className="text-[13px] leading-relaxed text-soft">
              Ouvre un litige si le créateur ne livre pas, ou si le rendu ne correspond pas à ce qui était prévu. L&apos;argent reste bloqué et l&apos;équipe UTUZIC tranche.
            </p>
            <textarea name="body" rows={3} required maxLength={2000} placeholder="Explique ce qui ne va pas" className={inputClass} />
            <button className="min-h-11 rounded-2xl bg-blood font-semibold text-white">Ouvrir un litige</button>
          </ActionForm>
        </details>
      )}
    </div>
  );
}

function ActionForm({
  id, serverAction, onDemo, action, children, className,
}: Pick<Props, "serverAction" | "onDemo"> & { id: string; action: OrderAction; children: ReactNode; className?: string }) {
  return (
    <form
      action={serverAction}
      onSubmit={(e) => {
        if (!onDemo) return;
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const problem = onDemo(action, { body: String(fd.get("body") ?? ""), link: String(fd.get("link") ?? "") });
        if (problem) alert(problem);
        else e.currentTarget.reset();
      }}
      className={className}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      {children}
    </form>
  );
}

const SYSTEM: Partial<Record<OrderEvent["kind"], string>> = {
  accepted: "Commande acceptée",
  declined: "Commande refusée, client remboursé",
  validated: "Rendu validé : le créateur est payé",
  auto_release: "72 h sans réponse : rendu validé automatiquement, créateur payé",
  auto_refund: "Pas de réponse sous 48 h : commande annulée, client remboursé",
};

function EventItem({ e, mine, otherName }: { e: OrderEvent; mine: boolean; otherName: string }) {
  const sys = SYSTEM[e.kind];
  if (sys || e.by === "system") {
    return (
      <li className="self-center rounded-full bg-surface-2 px-3 py-1 text-center text-[12px] text-soft">
        {sys ?? e.body} · {shortDate(e.at)}
      </li>
    );
  }
  const tag =
    e.kind === "brief" ? "Brief" :
    e.kind === "delivery" ? "Livraison" :
    e.kind === "revision" ? "Demande de retouche" :
    e.kind === "dispute" ? "Litige" :
    e.kind === "resolved" ? "Décision UTUZIC" : null;
  return (
    <li className={`flex max-w-[88%] flex-col gap-1.5 rounded-2xl p-3 text-sm ${mine ? "self-end bg-purple/20" : "self-start border border-line bg-surface/85"} ${e.kind === "delivery" ? "ring-2 ring-neon/60" : ""}`}>
      <span className="text-[11px] text-mute">
        {mine ? "Toi" : e.kind === "resolved" ? "UTUZIC" : otherName}
        {tag && <span className="ml-1.5 font-bold uppercase tracking-wide text-neon">{tag}</span>} · {shortDate(e.at)}
      </span>
      {e.body && <p className="whitespace-pre-line leading-relaxed">{e.body}</p>}
      {e.link && <FileLink href={e.link} />}
    </li>
  );
}

function FileLink({ href }: { href: string }) {
  let host = "fichier d'exemple UTUZIC";
  try {
    host = new URL(href).hostname.replace(/^www\./, "");
  } catch {
    // lien interne de la démo
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow ugc" className="flex min-h-11 items-center gap-2.5 rounded-xl border border-line-strong bg-night/40 px-3 py-2">
      <span aria-hidden="true" className="text-lg">📁</span>
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold">Ouvrir le fichier</span>
        <span className="block truncate text-[11px] text-mute">{host}</span>
      </span>
    </a>
  );
}
