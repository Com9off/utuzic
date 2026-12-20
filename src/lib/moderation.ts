export const REPORT_REASONS = [
  { key: "choquant", label: "Contenu choquant ou violent" },
  { key: "harcelement", label: "Harcèlement, insulte ou haine" },
  { key: "arnaque", label: "Arnaque ou faux profil" },
  { key: "droits", label: "Contenu volé (droits d'auteur)" },
  { key: "spam", label: "Spam ou pub abusive" },
  { key: "autre", label: "Autre chose" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["key"];
export type ReportTarget = "work" | "profile" | "comment";

export const reasonLabel = (key: string) => REPORT_REASONS.find((r) => r.key === key)?.label ?? key;
