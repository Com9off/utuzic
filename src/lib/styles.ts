/** Les styles des musiques urbaines, pour taguer les publications et filtrer le fil. */
export const STYLES = ["Rap", "Drill", "Trap", "R&B", "Afro", "Pop urbaine", "Dancehall", "Latino", "Zouk / Kompa", "Autre"] as const;
export type Style = (typeof STYLES)[number];

export function asStyle(v: unknown): Style | null {
  return typeof v === "string" && (STYLES as readonly string[]).includes(v) ? (v as Style) : null;
}
