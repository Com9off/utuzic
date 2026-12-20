/** Frais de service payés par le client sur chaque réservation (12 %). */
export const FEE_RATE = 0.12;

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Sans Supabase configuré, l'appli tourne en mode démo avec des données d'exemple. */
export const isDemo = !supabaseUrl || !supabaseAnonKey;
export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
