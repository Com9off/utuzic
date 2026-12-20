/** Programme « Parrains UTUZIC » : 30 pros sur invitation, récompensés par paliers d'inscrits vérifiés. */

export const REFERRAL_COOKIE = "utuzic-parrain";
export const SPONSOR_SEATS = 30;

export type Tier = { goal: number; reward: string; detail: string };

export const TIERS: Tier[] = [
  { goal: 50, reward: "Pro offert 6 mois + badge Parrain", detail: "Le badge s'affiche sur ton profil." },
  { goal: 200, reward: "5 boosts + mise en avant", detail: "Ton profil passe en tête de la page Découvrir pendant une semaine." },
  { goal: 500, reward: "Pro offert à vie", detail: "Plus jamais d'abonnement à payer." },
  {
    goal: 1000,
    reward: "10 % des revenus UTUZIC de tes filleuls",
    detail: "Sur toutes leurs réservations pendant 12 mois, versés chaque mois.",
  },
];

/** Code saisi ou reçu dans un lien : lettres et chiffres, en majuscules. */
export function cleanCode(value: string | null | undefined): string | null {
  const code = (value ?? "").trim().toUpperCase();
  return /^[A-Z0-9-]{3,20}$/.test(code) ? code : null;
}

export function nextTier(verified: number): Tier | null {
  return TIERS.find((t) => verified < t.goal) ?? null;
}

export function inviteLink(base: string, code: string) {
  return `${base.replace(/\/$/, "")}/?parrain=${encodeURIComponent(code)}`;
}

export type SponsorStats = { code: string; verified: number; pending: number };
