import type { Beat, Comment, ConversationSummary, Creator, CreditRole, Message, Post } from "./types";

/**
 * Données d'exemple affichées tant que Supabase n'est pas branché.
 * Les noms, les prix et les sons sont fictifs (instrus générées pour la démo).
 */
type DemoWork = {
  kind: Creator["works"][number]["kind"];
  title: string;
  genre: string | null;
  file?: string;
  caption?: string;
  at: string;
  likes: number;
  credits?: [CreditRole, string][];
  comments?: [string, string][];
  /** Son libre de droits utilisé dans la démo, avec son crédit. */
  source?: [string, string];
};

type DemoInput = Omit<Creator, "services" | "works" | "avatarUrl" | "hasPayments"> & {
  services: [string, number, string | null, boolean][];
  works: DemoWork[];
};

const raw: DemoInput[] = [
  {
    id: "d-tiago", handle: "tiago", displayName: "Tiago", category: "artiste", city: "Guéret", remote: true, followersCount: 87, isPro: false,
    bio: "Rappeur de la Creuse, je cherche une prod et un studio pour mon premier EP. Ouvert aux featurings.",
    services: [["Topline / écriture", 8000, "par titre", true]],
    works: [
      { kind: "video", title: "Freestyle dans la cuisine", genre: "Rap", file: "/demo/freestyle.mp4", at: "2026-12-20T09:30:00+01:00", likes: 41,
        caption: "Premier freestyle filmé direct dans l'appli. Prod de @dlx-beats.", credits: [["prod", "dlx-beats"]],
        source: ["Voix : « Bass In Your Face » de Donnie Ozone · CC BY 3.0", "https://archive.org/details/BassInYourFaceAcapellaTrapStyle140BPMCCBY"],
        comments: [["nyla-k", "Le flow sur la 2e partie !!"], ["dlx-beats", "Ça tue, on fait le son en entier ?"]] },
      { kind: "audio", title: "Go On and Get It (extrait)", genre: "Rap", file: "/demo/go-on-and-get-it.mp3", at: "2026-12-18T20:00:00+01:00", likes: 63,
        source: ["Son : « Go On and Get It » de MC J-Me, arrangé par Digi Hartatak · CC BY 3.0", "https://archive.org/details/go_on_and_get_it"],
        caption: "Le son qui m'a donné envie de rapper. Je le kicke en ce moment.",
        comments: [["studio-sud-side", "Content du rendu, reviens quand tu veux."]] },
    ],
  },
  {
    id: "d-nyla", handle: "nyla-k", displayName: "Nyla K", category: "artiste", city: "Clermont-Ferrand", remote: false, followersCount: 312, isPro: false,
    bio: "Chanteuse R&B, 3 singles sortis. Je fais des featurings et des chœurs en studio.",
    services: [["Featuring", 12000, "par titre", false], ["Chœurs en studio", 6000, "la séance", false]],
    works: [
      { kind: "audio", title: "Pluie d'été", genre: "R&B", file: "/demo/pluie-d-ete.mp3", at: "2026-12-19T18:00:00+01:00", likes: 128,
        credits: [["studio", "studio-sud-side"], ["mix", "studio-sud-side"]], comments: [["tiago", "En boucle depuis hier."]] },
      { kind: "video", title: "Pluie d'été (live)", genre: "R&B", file: "/demo/pluie-live.mp4", at: "2026-12-12T18:00:00+01:00", likes: 96,
        credits: [["clip", "oeil-noir-films"]] },
    ],
  },
  {
    id: "d-kayo", handle: "kayo-prod", displayName: "Kayo Prod", category: "beatmaker", city: "Brest", remote: true, followersCount: 205, isPro: false,
    bio: "Beatmaker breton, boom bap et R&B. Je vends mes instrus ici et je fais des séances de prod à distance.",
    services: [["Séance de prod à distance", 6000, "2 h", true]],
    works: [
      { kind: "audio", title: "Vinyle (extrait)", genre: "Boom bap", file: "/demo/beat-vinyle.mp3", at: "2026-12-19T11:00:00+01:00", likes: 22,
        caption: "Nouvelle instru dispo dans ma boutique, location ou exclu." },
    ],
  },
  {
    id: "d-mara", handle: "mara-graph", displayName: "Mara Graph", category: "graphiste", city: "Rennes", remote: true, followersCount: 540, isPro: false,
    bio: "Covers de singles et visuels réseaux pour artistes indé. Tout se fait à distance.",
    services: [["Cover de single", 6000, null, true], ["Pack cover + visuels réseaux", 11000, null, true]],
    works: [
      { kind: "image", title: "Cover « Creuse la nuit »", genre: "Visuels", file: "/demo/cover-creuse.jpg", at: "2026-12-17T12:00:00+01:00", likes: 34,
        caption: "La cover du premier son de @tiago." },
      { kind: "image", title: "Cover « Sud »", genre: "Visuels", file: "/demo/cover-sud.jpg", at: "2026-12-10T12:00:00+01:00", likes: 18 },
    ],
  },
  {
    id: "d-sud", handle: "studio-sud-side", displayName: "Studio Sud Side", category: "studio", city: "Marseille", remote: true, followersCount: 960, isPro: true,
    bio: "Studio indépendant, cabine traitée, ingé son sur place. Mix et master possibles à distance.",
    services: [["Enregistrement", 3500, "l'heure", false], ["Mix", 9000, "par titre", true], ["Mix + master à distance", 12000, "par titre", true]],
    works: [{ kind: "audio", title: "Showreel mix", genre: "Studio", file: "/demo/showreel-mix.mp3", at: "2026-12-05T12:00:00+01:00", likes: 57 }],
  },
  {
    id: "d-b2b", handle: "bloc-2-booking", displayName: "Bloc 2 Booking", category: "manager", city: "Lille", remote: true, followersCount: 1200, isPro: true,
    bio: "Management et booking de jeunes artistes. Premier rendez-vous en visio pour faire le point sur ton projet.",
    services: [["Rendez-vous conseil carrière", 4000, "45 min", true]],
    works: [{ kind: "video", title: "Présentation", genre: "Management", file: "/demo/presentation.mp4", at: "2026-11-30T12:00:00+01:00", likes: 40,
      source: ["Son : « Knowledge Is Painful » de Deadman & Digi Hartatak feat. MC J-Me · CC BY 3.0", "https://archive.org/details/knowledge_is_painful"] }],
  },
  {
    id: "d-dlx", handle: "dlx-beats", displayName: "DLX Beats", category: "beatmaker", city: "Paris 19e", remote: true, followersCount: 1840, isPro: true,
    bio: "Beatmaker drill et trap. Instrus en location ou en exclusif dans ma boutique, et séances de prod dans mon home studio.",
    services: [["Séance de prod avec moi", 4000, "l'heure", false], ["Instru sur mesure", 25000, null, true]],
    works: [
      { kind: "audio", title: "Nuit blanche", genre: "Drill", file: "/demo/nuit-blanche.mp3", at: "2026-12-16T22:00:00+01:00", likes: 211 },
      { kind: "audio", title: "Périph", genre: "Trap", file: "/demo/periph.mp3", at: "2026-12-08T22:00:00+01:00", likes: 174 },
    ],
  },
  {
    id: "d-oeil", handle: "oeil-noir-films", displayName: "Œil Noir Films", category: "clippeur", city: "Lyon", remote: false, followersCount: 2310, isPro: true,
    bio: "Clips et visualizers. Je me déplace partout en France, frais de route en plus.",
    services: [["Clip, 1 jour de tournage", 45000, null, false], ["Visualizer", 15000, null, true]],
    works: [{ kind: "video", title: "Showreel clips", genre: "Vidéo", file: "/demo/showreel-clips.mp4", at: "2026-12-01T12:00:00+01:00", likes: 302,
      source: ["Son : « Get Back » de MC J-Me · CC BY 3.0", "https://archive.org/details/Jaime"] }],
  },
];

const nameOf = (handle: string) => raw.find((r) => r.handle === handle)?.displayName ?? handle;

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
    fileUrl: w.file ?? null,
    likeCount: w.likes,
    source: w.source ? { label: w.source[0], url: w.source[1] } : null,
    repostCount: Math.round(w.likes / 6),
    credits: (w.credits ?? []).map(([role, handle]) => ({ role, handle, name: nameOf(handle) })),
    comments: (w.comments ?? []).map(([handle, body], j): Comment => ({
      id: `${c.id}-w${i}-c${j}`, authorHandle: handle, authorName: nameOf(handle), body, createdAt: w.at,
    })),
  })),
}));

/** Toutes les publications de démo, les plus récentes d'abord. */
export const DEMO_POSTS: Post[] = DEMO_CREATORS.flatMap(({ services: _s, works, ...author }) =>
  works.map((w) => ({ ...w, author })),
).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

/** Republications de démo : les plus gros comptes poussent les pépites. */
export const DEMO_REPOSTS: Record<string, string[]> = {
  "dlx-beats": ["d-tiago-w0", "d-nyla-w0"],
  "studio-sud-side": ["d-tiago-w1"],
  "oeil-noir-films": ["d-nyla-w1", "d-kayo-w0"],
};

/** Boutique d'instrus de démo. Les extraits portent un petit carillon en filigrane. */
const beat = (
  id: string, handle: string, title: string, genre: string, bpm: number, musicalKey: string, file: string,
  lease: number, exclusive: number, at: string, sold = false,
): Beat => {
  const c = raw.find((r) => r.handle === handle)!;
  return {
    id, creatorId: c.id, creatorHandle: handle, creatorName: c.displayName, title, genre, bpm, musicalKey,
    previewUrl: `/demo/${file}`, leaseCents: lease, exclusiveCents: exclusive, exclusiveSold: sold, createdAt: at,
  };
};

export const DEMO_BEATS: Beat[] = [
  beat("b-banlieue", "dlx-beats", "Banlieue grise", "Drill", 144, "Si bémol mineur", "beat-banlieue.mp3", 3000, 18000, "2026-12-19T20:00:00+01:00"),
  beat("b-brume", "dlx-beats", "Brume", "Trap", 130, "Fa dièse mineur", "beat-brume.mp3", 2500, 15000, "2026-12-14T20:00:00+01:00"),
  beat("b-nuit", "dlx-beats", "Nuit blanche", "Drill", 142, "Fa mineur", "nuit-blanche.mp3", 3000, 20000, "2026-12-10T20:00:00+01:00", true),
  beat("b-vinyle", "kayo-prod", "Vinyle", "Boom bap", 88, "Sol mineur", "beat-vinyle.mp3", 2000, 12000, "2026-12-19T11:00:00+01:00"),
  beat("b-ocean", "kayo-prod", "Océan", "R&B", 78, "Ré majeur", "beat-ocean.mp3", 2500, 14000, "2026-12-16T11:00:00+01:00"),
  beat("b-soleil", "kayo-prod", "Soleil de Brest", "Afro", 106, "La majeur", "beat-soleil.mp3", 2000, 12000, "2026-12-11T11:00:00+01:00"),
];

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
  "demo-sud": [{ id: "1", mine: false, body: "Tu peux passer jeudi pour la prise de voix ?", createdAt: "2026-12-19T18:40:00+01:00" }],
  "demo-mara": [{ id: "1", mine: false, body: "Voici 3 pistes pour ta cover.", createdAt: "2026-12-15T14:05:00+01:00" }],
};
