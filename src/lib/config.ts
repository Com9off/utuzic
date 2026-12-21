/**
 * Frais de service payés par le client (le créateur garde 100 % de son prix). Choix de Clement, 21 déc 2026 :
 * 8 % en offre de lancement, puis 12 % automatiquement après LAUNCH_OFFER_BOOKINGS réservations.
 * Pour changer un taux ou le seuil, il suffit de modifier ces trois lignes.
 */
export const LAUNCH_FEE_RATE = 0.08;
export const STANDARD_FEE_RATE = 0.12;
export const LAUNCH_OFFER_BOOKINGS = 1000;

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Sans Supabase configuré, l'appli tourne en mode démo avec des données d'exemple. */
export const isDemo = !supabaseUrl || !supabaseAnonKey;
export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
