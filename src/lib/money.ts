import { LAUNCH_FEE_RATE } from "./config";

export function feeFor(priceCents: number, rate: number) {
  return Math.round(priceCents * rate);
}

/** « Frais de service UTUZIC (8 %, offre de lancement) ». */
export function feeLabel(rate: number) {
  const pct = `${(rate * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}\u00a0%`;
  return rate === LAUNCH_FEE_RATE ? `${pct}, offre de lancement` : pct;
}

export function euros(cents: number) {
  const hasCents = cents % 100 !== 0;
  return (
    (cents / 100).toLocaleString("fr-FR", {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2,
    }).replace(/\s/g, "\u202f") + "\u00a0€"
  );
}

export function followers(n: number) {
  return n.toLocaleString("fr-FR") + (n > 1 ? " abonnés" : " abonné");
}

export function shortDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });
}

/** Convertit la valeur d'un champ datetime-local (heure de Paris) en date absolue. */
export function parisLocalToDate(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return new Date(NaN);
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris", hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(new Date(asUtc));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const parisAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return new Date(asUtc - (parisAsUtc - asUtc));
}

/** « il y a 3 h », « il y a 2 j » : l'âge d'une publication. */
export function timeAgo(iso: string, now = Date.now()) {
  const min = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return `il y a ${d} j`;
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
}

/** 4 100 → « 4,1 k », 980 → « 980 ». */
export function compact(n: number) {
  if (n < 1000) return String(n);
  return (n / 1000).toLocaleString("fr-FR", { maximumFractionDigits: n < 10_000 ? 1 : 0 }) + "\u00a0k";
}
