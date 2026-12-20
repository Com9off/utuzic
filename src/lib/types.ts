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
  followersCount: number;
  hasPayments: boolean;
  services: Service[];
  works: Work[];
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
  } | null;
};

export type Badge = { creatorHandle: string; creatorName: string; followersAtFollow: number; followedAt: string };

export type BookingStatus = "pending_payment" | "requested" | "accepted" | "declined" | "completed" | "cancelled";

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
