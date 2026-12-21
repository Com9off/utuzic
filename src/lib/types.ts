export type CategoryKey = "artiste" | "beatmaker" | "studio" | "clippeur" | "graphiste" | "manager";

export const CATEGORIES: { key: CategoryKey; label: string; plural: string }[] = [
  { key: "artiste", label: "Artiste", plural: "Artistes" },
  { key: "beatmaker", label: "Beatmaker", plural: "Beatmakers" },
  { key: "studio", label: "Studio", plural: "Studios" },
  { key: "clippeur", label: "Clippeur", plural: "Clippeurs" },
  { key: "graphiste", label: "Graphiste", plural: "Graphistes" },
  { key: "manager", label: "Manager / label", plural: "Managers et labels" },
];

export function categoryLabel(key: string | null | undefined) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? "";
}

export type AccountType = "creator" | "discoverer";

export type Service = {
  id: string;
  creatorId: string;
  title: string;
  priceCents: number;
  unit: string | null;
  remoteOk: boolean;
};

/** Un service facturé à l'heure (séance studio…) : on choisit le nombre d'heures. */
export function isHourly(s: Pick<Service, "unit">) {
  return /heure/i.test(s.unit ?? "");
}

export type CreditRole = "prod" | "studio" | "mix" | "clip" | "cover" | "feat";

export const CREDIT_ROLES: { key: CreditRole; label: string }[] = [
  { key: "prod", label: "Prod" },
  { key: "studio", label: "Enregistré chez" },
  { key: "mix", label: "Mix / master" },
  { key: "clip", label: "Clip" },
  { key: "cover", label: "Cover" },
  { key: "feat", label: "Feat" },
];

export function creditLabel(role: string) {
  return CREDIT_ROLES.find((r) => r.key === role)?.label ?? role;
}

export type Credit = { role: CreditRole; handle: string; name: string };

export type Work = {
  id: string;
  kind: "audio" | "video" | "image";
  title: string;
  caption: string | null;
  fileUrl: string | null;
  genre: string | null;
  createdAt: string;
  credits: Credit[];
  likeCount: number;
  repostCount: number;
  /** Lectures (vidéo ou son lancé, image ouverte). */
  viewCount: number;
  /** Crédit d'un son libre de droits (démo). */
  source?: { label: string; url: string } | null;
  comments: Comment[];
};

export type Comment = { id: string; authorName: string; authorHandle: string | null; body: string; createdAt: string };

export type BeatLicense = "lease" | "exclusive";

export type Beat = {
  id: string;
  creatorId: string;
  creatorHandle: string;
  creatorName: string;
  title: string;
  genre: string;
  bpm: number;
  musicalKey: string;
  previewUrl: string | null;
  leaseCents: number;
  exclusiveCents: number;
  exclusiveSold: boolean;
  createdAt: string;
};

/** Une publication dans le fil, avec son auteur. */
export type Post = Work & { author: Omit<Creator, "services" | "works"> };

export type Creator = {
  id: string;
  handle: string;
  displayName: string;
  category: CategoryKey;
  city: string;
  bio: string;
  remote: boolean;
  avatarUrl: string | null;
  /** Photo de couverture (format 3:1) ; sinon un dégradé nuit néon. */
  coverUrl: string | null;
  followersCount: number;
  /** Professionnel vérifié (SIRET) ; sinon particulier. */
  isPro: boolean;
  hasPayments: boolean;
  /** Vie du profil (démo pour l'instant ; avec les vrais comptes, calculée depuis les réservations et les avis). */
  profile?: CreatorProfile | null;
  services: Service[];
  works: Work[];
};

export type Review = {
  authorHandle: string | null;
  authorName: string;
  rating: number;
  text: string;
  service: string;
  createdAt: string;
};

export type CreatorProfile = {
  banner: [string, string];
  memberSince: string;
  responseTime: string;
  completedJobs: number;
  rating: { average: number; count: number } | null;
  tags: string[];
  reviews: Review[];
};

export type Viewer = {
  id: string;
  email: string | null;
  profile: {
    handle: string;
    displayName: string;
    accountType: AccountType;
    category: CategoryKey | null;
    city: string;
    bio: string;
    remote: boolean;
    stripeAccountId: string | null;
    isAdmin: boolean;
    avatarUrl: string | null;
    coverUrl: string | null;
  } | null;
};

export type Badge = { creatorHandle: string; creatorName: string; followersAtFollow: number; followedAt: string };

export type BookingStatus = "pending_payment" | "requested" | "accepted" | "delivered" | "disputed" | "declined" | "completed" | "cancelled";

/** Délais des commandes : le créateur a 48 h pour accepter ; le client 72 h pour valider une livraison. */
export const ACCEPT_HOURS = 48;
export const VALIDATE_HOURS = 72;

export type OrderEventKind =
  | "brief" | "message" | "accepted" | "declined" | "delivery" | "revision" | "validated" | "dispute" | "auto_release" | "auto_refund" | "resolved";

export type OrderEvent = {
  id: string;
  kind: OrderEventKind;
  by: "client" | "creator" | "system";
  body: string | null;
  link: string | null;
  at: string;
};

/** Une commande vue par l'une des deux parties, avec son fil. */
export type Order = {
  id: string;
  status: BookingStatus;
  serviceTitle: string;
  mode: "remote" | "onsite";
  scheduledAt: string;
  priceCents: number;
  feeCents: number;
  hours: number;
  role: "client" | "creator";
  otherName: string;
  otherHandle: string;
  otherAvatarUrl: string | null;
  revisionsIncluded: number;
  revisionsUsed: number;
  /** Début du délai d'acceptation (paiement reçu). */
  requestedAt: string;
  deliveredAt: string | null;
  events: OrderEvent[];
};

export type Booking = {
  id: string;
  status: BookingStatus;
  serviceTitle: string;
  otherName: string;
  otherHandle: string;
  scheduledAt: string;
  mode: "remote" | "onsite";
  priceCents: number;
  feeCents: number;
  role: "client" | "creator";
};

export type ConversationSummary = {
  id: string;
  otherName: string;
  otherHandle: string;
  lastMessage: string;
  lastAt: string;
};

export type Message = { id: string; mine: boolean; body: string; createdAt: string };

export type Notification = {
  id: string;
  kind: "follow" | "like" | "comment" | "credit" | "booking";
  who: { handle: string | null; name: string; avatarUrl?: string | null };
  text: string;
  href: string;
  at: string;
};
