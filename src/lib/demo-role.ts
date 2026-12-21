/** En démo : le type de compte qu'on essaie, gardé dans un cookie pour que le serveur affiche le bon profil. */
export const DEMO_ROLE_COOKIE = "utuzic-demo-role";
export const DEMO_ROLES = [
  { key: "decouvreur", label: "Découvreur", hint: "Fan, gratuit" },
  { key: "createur", label: "Créateur", hint: "Particulier (Tiago)" },
  { key: "pro", label: "✓ PRO", hint: "Pro vérifié (Le Hangar)" },
  { key: "admin", label: "Admin", hint: "Équipe UTUZIC" },
] as const;
export type DemoRole = (typeof DEMO_ROLES)[number]["key"];

export function asDemoRole(v: string | undefined): DemoRole {
  return DEMO_ROLES.some((r) => r.key === v) ? (v as DemoRole) : "createur";
}
