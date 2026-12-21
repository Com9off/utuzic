import type { Post } from "./types";

/**
 * Classement « En feu » : ce qui cartonne en ce moment chez les ARTISTES, quel que soit leur nombre
 * d'abonnés (choix de Clement). Les pros ont leur propre classement, par note : « Les mieux notés ».
 *
 * - Seules les publications des 7 derniers jours comptent.
 * - Réactions pondérées : j'aime ×1, commentaire ×2, republication ×3 (plus c'est engageant, plus ça pèse).
 * - Rapportées aux lectures (+200 pour qu'un post vu 10 fois ne passe pas devant une vidéo vue 5 000 fois).
 * - Un peu de fraîcheur : un post d'hier passe devant un post de la semaine dernière à réactions égales.
 * Résultat : un freestyle qui pète chez un petit compte peut passer devant un gros compte qui stagne.
 */
export const WINDOW_DAYS = 7;
/** Volume minimal de réactions pour le badge « En feu », pour qu'un post à 3 j'aime n'y soit pas. */
const MIN_REACTIONS = 25;

export function reactions(p: Post): number {
  return p.likeCount + 2 * p.comments.length + 3 * p.repostCount;
}

export function heatScore(p: Post, now: number): number {
  const ageH = Math.max(0, (now - new Date(p.createdAt).getTime()) / 3_600_000);
  if (ageH > WINDOW_DAYS * 24) return 0;
  const volume = reactions(p);
  const rate = volume / (p.viewCount + 200);
  return rate * Math.log10(10 + volume) / (1 + ageH / 48);
}

export type Trending = { post: Post; score: number; rank: number };

export function rankTrending(posts: Post[], now: number): Trending[] {
  return posts
    .filter((post) => post.author.category === "artiste")
    .map((post) => ({ post, score: heatScore(post, now) }))
    .filter((t) => t.score > 0 && reactions(t.post) >= MIN_REACTIONS)
    .sort((a, b) => b.score - a.score)
    .map((t, i) => ({ ...t, rank: i + 1 }));
}

/** La pépite (moins de 1 000 abonnés) la mieux classée de la semaine. */
export function pepiteOfWeek(ranked: Trending[]): Trending | null {
  return ranked.find((t) => t.post.author.followersCount < 1000) ?? null;
}
