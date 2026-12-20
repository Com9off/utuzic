import { FEE_RATE } from "./config";

export function feeFor(priceCents: number) {
  return Math.round(priceCents * FEE_RATE);
}

export function euros(cents: number) {
  const hasCents = cents % 100 !== 0;
  return (
    (cents / 100).toLocaleString("fr-FR", {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2,
    }) + " €"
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
