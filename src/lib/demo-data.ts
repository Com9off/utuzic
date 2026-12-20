import type { Creator, ConversationSummary, CreditRole, Message, Post } from "./types";

/**
 * Données d'exemple affichées tant que Supabase n'est pas branché.
 * Les noms et les prix sont fictifs.
 */
type DemoInput = Omit<Creator, "services" | "works" | "avatarUrl" | "hasPayments"> & {
  services: [string, number, string | null, boolean][];
  works: {
    kind: Creator["works"][number]["kind"];
    title: string;
    genre: string | null;
    caption?: string;
    at: string;
    credits?: [CreditRole, string][];
  }[];
};

const raw: DemoInput[] = [
  {
    id: "d-tiago", handle: "tiago", displayName: "Tiago", category: "artiste", city: "Guéret", remote: true, followersCount: 87,
    bio: "Rappeur de la Creuse, je cherche une prod et un studio pour mon premier EP. Ouvert aux featurings.",
    services: [["Topline / écriture", 8000, "par titre", true]],
    works: [
      { kind: "video", title: "Freestyle dans la cuisine", genre: "Rap", at: "2026-12-20T09:30:00+01:00", caption: "Premier freestyle filmé direct dans l'appli. Prod de @dlx-beats.", credits: [["prod", "dlx-beats"]] },
      { kind: "audio", title: "Creuse la nuit", genre: "Rap", at: "2026-12-18T20:00:00+01:00", caption: "Mon premier son studio.", credits: [["prod", "dlx-beats"], ["studio", "studio-sud-side"], ["cover", "mara-graph"]] },
    ],
  },
  {
    id: "d-nyla", handle: "nyla-k", displayName: "Nyla K", category: "artiste", city: "Clermont-Ferrand", remote: false, followersCount: 312,
    bio: "Chanteuse R&B, 3 singles sortis. Je fais des featurings et des chœurs en studio.",
    services: [["Featuring", 12000, "par titre", false], ["Chœurs en studio", 6000, "la séance", false]],
    works: [
      { kind: "audio", title: "Pluie d'été", genre: "R&B", at: "2026-12-19T18:00:00+01:00", credits: [["studio", "studio-sud-side"], ["mix", "studio-sud-side"]] },
      { kind: "video", title: "Pluie d'été (live)", genre: "R&B", at: "2026-12-12T18:00:00+01:00", credits: [["clip", "oeil-noir-films"]] },
    ],
  },
  {
    id: "d-mara", handle: "mara-graph", displayName: "Mara Graph", category: "graphiste", city: "Rennes", remote: true, followersCount: 540,
    bio: "Covers de singles et visuels réseaux pour artistes indé. Tout se fait à distance.",
    services: [["Cover de single", 6000, null, true], ["Pack cover + visuels réseaux", 11000, null, true]],
    works: [
      { kind: "image", title: "Cover « Creuse la nuit »", genre: "Visuels", at: "2026-12-17T12:00:00+01:00", caption: "La cover du premier son de @tiago." },
      { kind: "image", title: "Cover « Sud »", genre: "Visuels", at: "2026-12-10T12:00:00+01:00" },
    ],
  },
  {
    id: "d-sud", handle: "studio-sud-side", displayName: "Studio Sud Side", category: "studio", city: "Marseille", remote: true, followersCount: 960,
    bio: "Studio indépendant, cabine traitée, ingé son sur place. Mix et master possibles à distance.",
    services: [["Enregistrement", 3500, "l'heure", false], ["Mix", 9000, "par titre", true], ["Mix + master à distance", 12000, "par titre", true]],
    works: [{ kind: "audio", title: "Showreel mix", genre: "Studio", at: "2026-12-05T12:00:00+01:00" }],
  },
  {
    id: "d-b2b", handle: "bloc-2-booking", displayName: "Bloc 2 Booking", category: "manager", city: "Lille", remote: true, followersCount: 1200,
    bio: "Management et booking de jeunes artistes. Premier rendez-vous en visio pour faire le point sur ton projet.",
    services: [["Rendez-vous conseil carrière", 4000, "45 min", true]],
    works: [{ kind: "video", title: "Présentation", genre: "Management", at: "2026-11-30T12:00:00+01:00" }],
  },
  {
    id: "d-dlx", handle: "dlx-beats", displayName: "DLX Beats", category: "beatmaker", city: "Paris 19e", remote: true, followersCount: 1840,
    bio: "Beatmaker drill et trap. Instrus exclusives ou en location, et séances de prod dans mon home studio.",
    services: [["Instru exclusive", 15000, null, true], ["Location instru (non exclusive)", 3000, null, true], ["Séance de prod avec moi", 8000, "2 h", false]],
    works: [
      { kind: "audio", title: "Nuit blanche", genre: "Drill", at: "2026-12-16T22:00:00+01:00" },
      { kind: "audio", title: "Périph", genre: "Trap", at: "2026-12-08T22:00:00+01:00" },
    ],
  },
  {
    id: "d-oeil", handle: "oeil-noir-films", displayName: "Œil Noir Films", category: "clippeur", city: "Lyon", remote: false, followersCount: 2310,
    bio: "Clips et visualizers. Je me déplace partout en France, frais de route en plus.",
    services: [["Clip, 1 jour de tournage", 45000, null, false], ["Visualizer", 15000, null, true]],
    works: [{ kind: "video", title: "Showreel clips", genre: "Vidéo", at: "2026-12-01T12:00:00+01:00" }],
  },
];

export const DEMO_CREATORS: Creator[] = raw.map((c) => ({
  ...c,
  avatarUrl: null,
  hasPayments: true,
  services: c.services.map(([title, priceCents, unit, remoteOk], i) => ({
    id: `${c.id}-s${i}`, creatorId: c.id, title, priceCents, unit, remoteOk,
  })),
  works: c.works.map((w, i) => ({
    id: `${c.id}-w${i}`,
    kind: w.kind,
    title: w.title,
    genre: w.genre,
    caption: w.caption ?? null,
    createdAt: w.at,
    fileUrl: null,
    credits: (w.credits ?? []).map(([role, handle]) => ({
      role,
      handle,
      name: raw.find((r) => r.handle === handle)?.displayName ?? handle,
    })),
  })),
}));

/** Toutes les publications de démo, les plus récentes d'abord. */
export const DEMO_POSTS: Post[] = DEMO_CREATORS.flatMap(({ services: _s, works, ...author }) =>
  works.map((w) => ({ ...w, author })),
).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

export const DEMO_CONVERSATIONS: ConversationSummary[] = [
  { id: "demo-dlx", otherName: "DLX Beats", otherHandle: "dlx-beats", lastMessage: "Je t'envoie le pack d'instrus ce soir.", lastAt: "2026-12-20T09:12:00+01:00" },
  { id: "demo-sud", otherName: "Studio Sud Side", otherHandle: "studio-sud-side", lastMessage: "Tu peux passer jeudi pour la prise de voix ?", lastAt: "2026-12-19T18:40:00+01:00" },
  { id: "demo-mara", otherName: "Mara Graph", otherHandle: "mara-graph", lastMessage: "Voici 3 pistes pour ta cover.", lastAt: "2026-12-15T14:05:00+01:00" },
];

export const DEMO_MESSAGES: Record<string, Message[]> = {
  "demo-dlx": [
    { id: "1", mine: true, body: "Salut, j'ai écouté Nuit blanche, t'as d'autres instrus dans ce style ?", createdAt: "2026-12-20T08:50:00+01:00" },
    { id: "2", mine: false, body: "Yes, j'en ai 4 ou 5. Je t'envoie le pack d'instrus ce soir.", createdAt: "2026-12-20T09:12:00+01:00" },
  ],
  "demo-sud": [
    { id: "1", mine: false, body: "Tu peux passer jeudi pour la prise de voix ?", createdAt: "2026-12-19T18:40:00+01:00" },
  ],
  "demo-mara": [
    { id: "1", mine: false, body: "Voici 3 pistes pour ta cover.", createdAt: "2026-12-15T14:05:00+01:00" },
  ],
};
