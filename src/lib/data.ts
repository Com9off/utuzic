import "server-only";
import { isDemo, LAUNCH_FEE_RATE, LAUNCH_OFFER_BOOKINGS, STANDARD_FEE_RATE } from "./config";
import { DEMO_BEATS, DEMO_CONVERSATIONS, DEMO_CREATORS, DEMO_MESSAGES, DEMO_NOTIFICATIONS, DEMO_POSTS, DEMO_REPOSTS } from "./demo-data";
import { createSupabaseServer } from "./supabase/server";
import type { SponsorStats } from "./referral";
import { rankTrending, WINDOW_DAYS, type Trending } from "./trending";
import { rankPros } from "./top-pros";
import type {
  Badge, Beat, Booking, CategoryKey, Comment, ConversationSummary, Creator, Message, Notification, Post, Service, Viewer, Work,
} from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const WORK_FIELDS =
  "id, kind, title, genre, caption, file_url, created_at, like_count, repost_count, view_count, credits(role, profile:profiles(handle, display_name)), comments(id, body, created_at, author:profiles(handle, display_name))";
const AUTHOR_FIELDS = "id, handle, display_name, category, city, bio, remote, avatar_url, cover_url, followers_count, stripe_account_id, is_pro";

const CREATOR_SELECT =
  "id, handle, display_name, category, city, bio, remote, avatar_url, cover_url, followers_count, stripe_account_id, is_pro, services(id, creator_id, title, price_cents, unit, remote_ok), works(" + WORK_FIELDS + ")";

function toService(s: any): Service {
  return { id: s.id, creatorId: s.creator_id, title: s.title, priceCents: s.price_cents, unit: s.unit, remoteOk: s.remote_ok };
}

function toCreator(row: any): Creator {
  return {
    id: row.id,
    handle: row.handle,
    displayName: row.display_name,
    category: row.category,
    city: row.city,
    bio: row.bio,
    remote: row.remote,
    avatarUrl: row.avatar_url,
    coverUrl: row.cover_url ?? null,
    followersCount: row.followers_count,
    isPro: Boolean(row.is_pro),
    hasPayments: Boolean(row.stripe_account_id),
    services: (row.services ?? []).map(toService).sort((a: Service, b: Service) => a.priceCents - b.priceCents),
    works: (row.works ?? []).map(toWork).sort((a: Work, b: Work) => (a.createdAt < b.createdAt ? 1 : -1)),
  };
}

function toWork(w: any): Work {
  return {
    id: w.id, kind: w.kind, title: w.title, genre: w.genre, caption: w.caption, fileUrl: w.file_url, createdAt: w.created_at,
    credits: (w.credits ?? [])
      .filter((c: any) => c.profile)
      .map((c: any) => ({ role: c.role, handle: c.profile.handle, name: c.profile.display_name })),
    likeCount: w.like_count ?? 0,
    repostCount: w.repost_count ?? 0,
    viewCount: w.view_count ?? 0,
    comments: (w.comments ?? [])
      .map((c: any): Comment => ({
        id: c.id, body: c.body, createdAt: c.created_at,
        authorHandle: c.author?.handle ?? null, authorName: c.author?.display_name ?? "Membre",
      }))
      .sort((a: Comment, b: Comment) => (a.createdAt < b.createdAt ? -1 : 1)),
  };
}

function toPost(w: any): Post {
  const { services: _s, works: _w, ...author } = toCreator({ ...w.author, services: [], works: [] });
  return { ...toWork(w), author };
}

/** L'utilisateur connecté et son profil, ou null. */
export async function getViewer(): Promise<Viewer | null> {
  if (isDemo) return null;
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return {
    id: user.id,
    email: user.email ?? null,
    profile: p
      ? {
          handle: p.handle, displayName: p.display_name, accountType: p.account_type, category: p.category,
          city: p.city, bio: p.bio, remote: p.remote, stripeAccountId: p.stripe_account_id, isAdmin: Boolean(p.is_admin),
          avatarUrl: p.avatar_url ?? null, coverUrl: p.cover_url ?? null,
        }
      : null,
  };
}

/** Fil : les dernières publications des pépites (moins de 1 000 abonnés). */
export async function getFeed(): Promise<Post[]> {
  if (isDemo) return DEMO_POSTS.filter((p) => p.author.followersCount < 1000);
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("works")
    .select(`${WORK_FIELDS}, author:profiles!works_creator_id_fkey(${AUTHOR_FIELDS})`)
    .order("created_at", { ascending: false })
    .limit(60);
  return (data ?? []).map(toPost).filter((p) => p.author.followersCount < 1000).slice(0, 30);
}

/** Les pros les mieux notés, par métier. Hors démo, les avis arrivent avec les vraies réservations. */
export async function getTopPros() {
  if (isDemo) return rankPros(DEMO_CREATORS);
  return rankPros([]);
}

/** Classement « En feu » : les publications des 7 derniers jours qui cartonnent, tous comptes confondus. */
export async function getTrending(): Promise<Trending[]> {
  if (isDemo) {
    // La démo a des dates fixes : on se place 12 h après la publication la plus récente.
    const now = Math.max(...DEMO_POSTS.map((p) => new Date(p.createdAt).getTime())) + 12 * 3_600_000;
    return rankTrending(DEMO_POSTS, now);
  }
  const now = Date.now();
  const since = new Date(now - WINDOW_DAYS * 24 * 3_600_000).toISOString();
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("works")
    .select(`${WORK_FIELDS}, author:profiles!works_creator_id_fkey(${AUTHOR_FIELDS})`)
    .gte("created_at", since)
    .order("like_count", { ascending: false })
    .limit(300);
  return rankTrending((data ?? []).map(toPost), now);
}

/** Onglet « Abonnements » : les publications des créateurs suivis. En démo, tout (le tri se fait dans le navigateur). */
export async function getFollowingFeed(viewerId: string | null): Promise<Post[]> {
  if (isDemo) return DEMO_POSTS;
  if (!viewerId) return [];
  const supabase = await createSupabaseServer();
  const { data: rows } = await supabase.from("follows").select("creator_id").eq("follower_id", viewerId).limit(500);
  const ids = (rows ?? []).map((r) => r.creator_id);
  if (ids.length === 0) return [];
  const { data } = await supabase
    .from("works")
    .select(`${WORK_FIELDS}, author:profiles!works_creator_id_fkey(${AUTHOR_FIELDS})`)
    .in("creator_id", ids)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []).map(toPost);
}

/** Publications d'autres créateurs où ce créateur est crédité. */
export async function getCreditedPosts(creatorId: string, handle: string): Promise<Post[]> {
  if (isDemo) return DEMO_POSTS.filter((p) => p.credits.some((c) => c.handle === handle));
  const supabase = await createSupabaseServer();
  const { data: rows } = await supabase.from("credits").select("work_id").eq("profile_id", creatorId).limit(50);
  const ids = [...new Set((rows ?? []).map((r) => r.work_id))];
  if (ids.length === 0) return [];
  const { data } = await supabase
    .from("works")
    .select(`${WORK_FIELDS}, author:profiles!works_creator_id_fkey(${AUTHOR_FIELDS})`)
    .in("id", ids)
    .order("created_at", { ascending: false });
  return (data ?? []).map(toPost);
}

/** Publications d'autres créateurs que ce créateur a republiées, les plus récentes republications d'abord. */
export async function getRepostedPosts(creatorId: string, handle: string): Promise<Post[]> {
  if (isDemo) {
    const ids = DEMO_REPOSTS[handle] ?? [];
    return ids.map((id) => DEMO_POSTS.find((p) => p.id === id)).filter((p): p is Post => Boolean(p));
  }
  const supabase = await createSupabaseServer();
  const { data: rows } = await supabase
    .from("reposts")
    .select("work_id")
    .eq("profile_id", creatorId)
    .order("created_at", { ascending: false })
    .limit(30);
  const ids = (rows ?? []).map((r) => r.work_id);
  if (ids.length === 0) return [];
  const { data } = await supabase
    .from("works")
    .select(`${WORK_FIELDS}, author:profiles!works_creator_id_fkey(${AUTHOR_FIELDS})`)
    .in("id", ids);
  const posts = (data ?? []).map(toPost);
  return ids.map((id) => posts.find((p) => p.id === id)).filter((p): p is Post => Boolean(p));
}

export async function searchCreators(opts: { q?: string; cat?: string; remote?: boolean; pro?: boolean; style?: string | null }): Promise<Creator[]> {
  const byStyle = (c: Creator) => !opts.style || c.works.some((w) => w.genre === opts.style);
  const q = (opts.q ?? "").trim().toLowerCase();
  const cat = opts.cat && opts.cat !== "tous" ? (opts.cat as CategoryKey) : null;
  if (isDemo) {
    return DEMO_CREATORS.filter(
      (c) =>
        (!cat || c.category === cat) &&
        (!opts.remote || c.remote) &&
        (!opts.pro || c.isPro) &&
        (!q || `${c.displayName} ${c.city}`.toLowerCase().includes(q)) &&
        byStyle(c),
    );
  }
  const supabase = await createSupabaseServer();
  let query = supabase.from("profiles").select(CREATOR_SELECT).eq("account_type", "creator");
  if (cat) query = query.eq("category", cat);
  if (opts.remote) query = query.eq("remote", true);
  if (opts.pro) query = query.eq("is_pro", true);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`display_name.ilike.%${safe}%,city.ilike.%${safe}%`);
  }
  const { data } = await query.order("followers_count", { ascending: false }).limit(50);
  return (data ?? []).map(toCreator).filter(byStyle);
}

export async function getCreator(handle: string): Promise<Creator | null> {
  if (isDemo) return DEMO_CREATORS.find((c) => c.handle === handle) ?? null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("profiles")
    .select(CREATOR_SELECT)
    .eq("handle", handle)
    .eq("account_type", "creator")
    .maybeSingle();
  return data ? toCreator(data) : null;
}

export async function getService(id: string): Promise<{ service: Service; creator: Creator } | null> {
  if (isDemo) {
    for (const c of DEMO_CREATORS) {
      const s = c.services.find((x) => x.id === id);
      if (s) return { service: s, creator: c };
    }
    return null;
  }
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("services").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: c } = await supabase.from("profiles").select(CREATOR_SELECT).eq("id", data.creator_id).maybeSingle();
  if (!c) return null;
  return { service: toService(data), creator: toCreator(c) };
}

export async function isFollowing(viewerId: string, creatorId: string) {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("follows")
    .select("creator_id")
    .eq("follower_id", viewerId)
    .eq("creator_id", creatorId)
    .maybeSingle();
  return Boolean(data);
}

export async function getFollowedIds(viewerId: string): Promise<string[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("follows").select("creator_id").eq("follower_id", viewerId);
  return (data ?? []).map((r) => r.creator_id);
}

export async function getBadges(viewerId: string): Promise<Badge[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("follows")
    .select("followers_at_follow, created_at, creator:profiles!follows_creator_id_fkey(handle, display_name)")
    .eq("follower_id", viewerId)
    .order("followers_at_follow", { ascending: true });
  return (data ?? []).map((r: any) => ({
    creatorHandle: r.creator.handle,
    creatorName: r.creator.display_name,
    followersAtFollow: r.followers_at_follow,
    followedAt: r.created_at,
  }));
}

export async function getBookings(viewerId: string): Promise<Booking[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("bookings")
    .select(
      "*, client:profiles!bookings_client_id_fkey(handle, display_name), creator:profiles!bookings_creator_id_fkey(handle, display_name)",
    )
    .or(`client_id.eq.${viewerId},creator_id.eq.${viewerId}`)
    .neq("status", "pending_payment")
    .order("scheduled_at", { ascending: true });
  return (data ?? []).map((b: any) => {
    const role = b.creator_id === viewerId ? "creator" : "client";
    const other = role === "creator" ? b.client : b.creator;
    return {
      id: b.id, status: b.status, serviceTitle: b.service_title, otherName: other.display_name, otherHandle: other.handle,
      scheduledAt: b.scheduled_at, mode: b.mode, priceCents: b.price_cents, feeCents: b.fee_cents, role,
    };
  });
}

export async function getConversations(viewerId: string | null): Promise<ConversationSummary[]> {
  if (isDemo || !viewerId) return isDemo ? DEMO_CONVERSATIONS : [];
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("conversations")
    .select(
      "id, user_a, user_b, last_message_at, a:profiles!conversations_user_a_fkey(handle, display_name), b:profiles!conversations_user_b_fkey(handle, display_name), messages(body, created_at)",
    )
    .order("last_message_at", { ascending: false })
    .order("created_at", { referencedTable: "messages", ascending: false })
    .limit(1, { referencedTable: "messages" });
  return (data ?? []).map((c: any) => {
    const other = c.user_a === viewerId ? c.b : c.a;
    return {
      id: c.id, otherName: other.display_name, otherHandle: other.handle,
      lastMessage: c.messages?.[0]?.body ?? "Nouvelle conversation", lastAt: c.last_message_at,
    };
  });
}

export async function getConversation(
  id: string,
  viewerId: string | null,
): Promise<{ summary: ConversationSummary; messages: Message[] } | null> {
  if (isDemo) {
    const summary = DEMO_CONVERSATIONS.find((c) => c.id === id);
    return summary ? { summary, messages: DEMO_MESSAGES[id] ?? [] } : null;
  }
  if (!viewerId) return null;
  const supabase = await createSupabaseServer();
  const { data: c } = await supabase
    .from("conversations")
    .select("id, user_a, user_b, last_message_at, a:profiles!conversations_user_a_fkey(handle, display_name), b:profiles!conversations_user_b_fkey(handle, display_name)")
    .eq("id", id)
    .maybeSingle();
  if (!c) return null;
  const { data: msgs } = await supabase
    .from("messages")
    .select("id, sender_id, body, created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })
    .limit(200);
  const other: any = c.user_a === viewerId ? c.b : c.a;
  return {
    summary: { id: c.id, otherName: other.display_name, otherHandle: other.handle, lastMessage: "", lastAt: c.last_message_at },
    messages: (msgs ?? []).map((m) => ({ id: m.id, mine: m.sender_id === viewerId, body: m.body, createdAt: m.created_at })),
  };
}

export async function getLikedIds(viewerId: string): Promise<string[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("likes").select("work_id").eq("profile_id", viewerId).limit(1000);
  return (data ?? []).map((r) => r.work_id);
}

export async function getRepostedIds(viewerId: string): Promise<string[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("reposts").select("work_id").eq("profile_id", viewerId).limit(1000);
  return (data ?? []).map((r) => r.work_id);
}

/* ---------- Boutique d'instrus ---------- */

const BEAT_SELECT = "*, creator:profiles!beats_creator_id_fkey(handle, display_name)";

function toBeat(b: any): Beat {
  return {
    id: b.id, creatorId: b.creator_id, creatorHandle: b.creator.handle, creatorName: b.creator.display_name,
    title: b.title, genre: b.genre, bpm: b.bpm, musicalKey: b.musical_key, previewUrl: b.preview_url,
    leaseCents: b.lease_cents, exclusiveCents: b.exclusive_cents, exclusiveSold: b.exclusive_sold, createdAt: b.created_at,
  };
}

export async function getBeats(opts: { genre?: string; creatorId?: string } = {}): Promise<Beat[]> {
  if (isDemo) {
    return DEMO_BEATS.filter(
      (b) => (!opts.genre || b.genre === opts.genre) && (!opts.creatorId || b.creatorId === opts.creatorId),
    ).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }
  const supabase = await createSupabaseServer();
  let q = supabase.from("beats").select(BEAT_SELECT);
  if (opts.genre) q = q.eq("genre", opts.genre);
  if (opts.creatorId) q = q.eq("creator_id", opts.creatorId);
  const { data } = await q.order("created_at", { ascending: false }).limit(100);
  return (data ?? []).map(toBeat);
}

export async function getBeat(id: string): Promise<Beat | null> {
  if (isDemo) return DEMO_BEATS.find((b) => b.id === id) ?? null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("beats").select(BEAT_SELECT).eq("id", id).maybeSingle();
  return data ? toBeat(data) : null;
}

export type Purchase = { id: string; beat: Beat; license: "lease" | "exclusive"; priceCents: number; feeCents: number; createdAt: string };

export async function getPurchases(viewerId: string): Promise<Purchase[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("beat_purchases")
    .select(`id, license, price_cents, fee_cents, created_at, beat:beats(${BEAT_SELECT})`)
    .eq("buyer_id", viewerId)
    .eq("status", "paid")
    .order("created_at", { ascending: false });
  return (data ?? []).map((p: any) => ({
    id: p.id, beat: toBeat(p.beat), license: p.license, priceCents: p.price_cents, feeCents: p.fee_cents, createdAt: p.created_at,
  }));
}

/** Créneaux déjà pris d'un créateur (pour griser le calendrier de réservation). */
export async function getTakenSlots(creatorId: string): Promise<string[]> {
  if (isDemo) return [];
  const supabase = await createSupabaseServer();
  const { data } = await supabase.rpc("taken_slots", { creator: creatorId });
  return (data ?? []).map((r: any) => r.scheduled_at);
}

/** Statistiques du parrain connecté, ou null s'il ne fait pas partie du programme. */
export async function getSponsorStats(): Promise<SponsorStats | null> {
  if (isDemo) return null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.rpc("sponsor_stats");
  const row = Array.isArray(data) ? data[0] : null;
  return row ? { code: row.code, verified: Number(row.verified), pending: Number(row.pending) } : null;
}

/* ---------- Modération ---------- */

export type ReportRow = {
  id: string; targetType: "work" | "profile" | "comment"; targetId: string; reason: string; details: string | null;
  createdAt: string; reporterName: string; targetLabel: string; targetHref: string | null;
};

/** Signalements ouverts (réservé aux admins ; la RLS ne renvoie rien aux autres). */
export async function getOpenReports(): Promise<ReportRow[]> {
  if (isDemo) {
    return [
      { id: "r1", targetType: "work", targetId: "d-kayo-w1", reason: "droits", details: "Je crois que la mélodie vient d'un son connu.",
        createdAt: "2026-12-20T21:40:00+01:00", reporterName: "Un membre", targetLabel: "« Soleil de Brest » de Kayo Prod", targetHref: "/c/kayo-prod" },
      { id: "r2", targetType: "profile", targetId: "d-yanis", reason: "arnaque", details: null,
        createdAt: "2026-12-20T18:05:00+01:00", reporterName: "Un membre", targetLabel: "Profil de Yanis", targetHref: "/c/yanis-bzh" },
    ];
  }
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("reports")
    .select("id, target_type, target_id, reason, details, created_at, reporter:profiles!reports_reporter_id_fkey(display_name)")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(100);
  const rows = data ?? [];
  const workIds = rows.filter((r) => r.target_type === "work").map((r) => r.target_id);
  const profileIds = rows.filter((r) => r.target_type === "profile").map((r) => r.target_id);
  const [{ data: works }, { data: profiles }] = await Promise.all([
    workIds.length ? supabase.from("works").select("id, title, author:profiles!works_creator_id_fkey(handle, display_name)").in("id", workIds) : Promise.resolve({ data: [] as any[] }),
    profileIds.length ? supabase.from("profiles").select("id, handle, display_name").in("id", profileIds) : Promise.resolve({ data: [] as any[] }),
  ]);
  return rows.map((r: any) => {
    const w = (works ?? []).find((x: any) => x.id === r.target_id);
    const p = (profiles ?? []).find((x: any) => x.id === r.target_id);
    return {
      id: r.id, targetType: r.target_type, targetId: r.target_id, reason: r.reason, details: r.details, createdAt: r.created_at,
      reporterName: r.reporter?.display_name ?? "Un membre",
      targetLabel: w ? `« ${w.title} » de ${w.author?.display_name}` : p ? `Profil de ${p.display_name}` : "Commentaire",
      targetHref: w ? `/c/${w.author?.handle}#post-${w.id}` : p ? `/c/${p.handle}` : null,
    };
  });
}

/** Notifications : nouveaux abonnés, j'aime et commentaires sur mes publications, les plus récents d'abord. */
export async function getNotifications(viewerId: string | null): Promise<Notification[]> {
  if (isDemo) return DEMO_NOTIFICATIONS;
  if (!viewerId) return [];
  const supabase = await createSupabaseServer();
  const [follows, likes, comments] = await Promise.all([
    supabase.from("follows").select("created_at, follower:profiles!follows_follower_id_fkey(handle, display_name)").eq("creator_id", viewerId).order("created_at", { ascending: false }).limit(30),
    supabase.from("likes").select("created_at, profile:profiles(handle, display_name), work:works!inner(id, title, creator_id)").eq("work.creator_id", viewerId).neq("profile_id", viewerId).order("created_at", { ascending: false }).limit(30),
    supabase.from("comments").select("id, body, created_at, author:profiles(handle, display_name), work:works!inner(id, title, creator_id)").eq("work.creator_id", viewerId).neq("author_id", viewerId).order("created_at", { ascending: false }).limit(30),
  ]);
  const me = (await supabase.from("profiles").select("handle").eq("id", viewerId).maybeSingle()).data?.handle ?? "";
  const list: Notification[] = [
    ...(follows.data ?? []).map((f: any, i: number): Notification => ({
      id: `f${i}`, kind: "follow", who: { handle: f.follower?.handle ?? null, name: f.follower?.display_name ?? "Quelqu'un" },
      text: "s'est abonné à toi", href: f.follower ? `/c/${f.follower.handle}` : "/profil", at: f.created_at,
    })),
    ...(likes.data ?? []).map((l: any, i: number): Notification => ({
      id: `l${i}`, kind: "like", who: { handle: l.profile?.handle ?? null, name: l.profile?.display_name ?? "Quelqu'un" },
      text: `aime « ${l.work.title} »`, href: `/c/${me}#post-${l.work.id}`, at: l.created_at,
    })),
    ...(comments.data ?? []).map((c: any): Notification => ({
      id: `c${c.id}`, kind: "comment", who: { handle: c.author?.handle ?? null, name: c.author?.display_name ?? "Quelqu'un" },
      text: `a commenté « ${c.work.title} » : ${c.body}`, href: `/c/${me}#post-${c.work.id}`, at: c.created_at,
    })),
  ];
  return list.sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 50);
}

/** « Ma playlist », dans l'ordre d'ajout. */
export async function getPlaylist(viewerId: string): Promise<Post[]> {
  const supabase = await createSupabaseServer();
  const { data: rows } = await supabase
    .from("playlist_items")
    .select("work_id")
    .eq("profile_id", viewerId)
    .order("created_at", { ascending: true })
    .limit(200);
  const ids = (rows ?? []).map((r) => r.work_id);
  if (ids.length === 0) return [];
  const { data } = await supabase
    .from("works")
    .select(`${WORK_FIELDS}, author:profiles!works_creator_id_fkey(${AUTHOR_FIELDS})`)
    .in("id", ids);
  const posts = (data ?? []).map(toPost);
  return ids.map((id) => posts.find((p) => p.id === id)).filter((p): p is Post => Boolean(p));
}

export async function getPlaylistIds(viewerId: string): Promise<string[]> {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("playlist_items").select("work_id").eq("profile_id", viewerId).limit(500);
  return (data ?? []).map((r) => r.work_id);
}

/** Taux des frais de service : offre de lancement tant que la plateforme n'a pas atteint le seuil de réservations. */
export async function getFeeRate(): Promise<number> {
  if (isDemo) return LAUNCH_FEE_RATE;
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.rpc("bookings_done_count");
  if (error || typeof data !== "number") return LAUNCH_FEE_RATE;
  return data < LAUNCH_OFFER_BOOKINGS ? LAUNCH_FEE_RATE : STANDARD_FEE_RATE;
}
