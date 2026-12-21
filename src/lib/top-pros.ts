import type { CategoryKey, Creator } from "./types";

/**
 * « Les pros les mieux notés », par métier.
 * - Au moins 3 avis pour apparaître (un seul 5 étoiles ne suffit pas).
 * - Note pondérée par le nombre d'avis : on part d'une note neutre de 4 sur 5, et les vrais avis
 *   prennent le dessus à mesure qu'ils s'accumulent. Un 4,9 sur 40 avis passe devant un 5 sur 3 avis.
 * - Les avis ne viennent que de clients ayant vraiment réservé (à brancher avec les paiements).
 */
export const MIN_REVIEWS = 3;
const PRIOR = 4;
const PRIOR_WEIGHT = 5;

export const PRO_CATEGORIES: CategoryKey[] = ["beatmaker", "studio", "clippeur", "graphiste", "manager"];

export function weightedRating(average: number, count: number) {
  return (average * count + PRIOR * PRIOR_WEIGHT) / (count + PRIOR_WEIGHT);
}

export function rankPros(creators: Creator[]) {
  return PRO_CATEGORIES.map((cat) => ({
    cat,
    pros: creators
      .filter((c) => c.category === cat && c.profile?.rating && c.profile.rating.count >= MIN_REVIEWS)
      .map((c) => ({ creator: c, score: weightedRating(c.profile!.rating!.average, c.profile!.rating!.count) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5),
  }));
}
