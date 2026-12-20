import type { Day } from "@/components/BookingForm";

const HOURS = [10, 12, 14, 16, 18, 20];
const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleString("fr-FR", { timeZone: "Europe/Paris", ...opts });

/**
 * Créneaux des 14 prochains jours (heure de Paris). `taken` contient les dates
 * ISO déjà réservées ; en démo, on en grise quelques-uns pour l'exemple.
 */
export function buildDays(taken: string[], seed: string, demo: boolean): Day[] {
  const takenKeys = new Set(taken.map((iso) => fmt(new Date(iso), { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })));
  const days: Day[] = [];
  const now = Date.now();
  for (let i = 1; i <= 14; i++) {
    const d = new Date(now + i * 86400000);
    const [dd, mm, yyyy] = fmt(d, { day: "2-digit", month: "2-digit", year: "numeric" }).split("/");
    if (fmt(d, { weekday: "short" }).startsWith("dim")) continue;
    const slots = HOURS.map((h, j) => {
      const value = `${yyyy}-${mm}-${dd}T${String(h).padStart(2, "0")}:00`;
      const key = `${dd}/${mm}/${yyyy} ${String(h).padStart(2, "0")}`;
      const pseudo = [...(seed + value)].reduce((n, c) => (n * 33 + c.charCodeAt(0)) % 101, 5);
      return { value, label: `${h} h`, taken: takenKeys.has(key) || (demo && (pseudo % 10 < 3 || (i === 1 && j < 3))) };
    });
    days.push({ key: `${yyyy}-${mm}-${dd}`, weekday: fmt(d, { weekday: "short" }).replace(".", ""), date: dd, slots });
  }
  return days;
}
