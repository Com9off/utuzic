import Link from "next/link";
import { compact } from "@/lib/money";
import { pepiteOfWeek, reactions, type Trending } from "@/lib/trending";
import { categoryLabel } from "@/lib/types";
import { Avatar } from "./Avatar";

/** En haut de Découvrir : la pépite n°1 de la semaine et le top « En feu », tous comptes confondus. */
export function TrendingTop({ ranked }: { ranked: Trending[] }) {
  if (ranked.length === 0) return null;
  const first = pepiteOfWeek(ranked);
  const top = ranked.filter((t) => t !== first).slice(0, 3);
  return (
    <section aria-labelledby="en-feu" className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="en-feu" className="font-display text-lg font-bold">🔥 En feu cette semaine</h2>
          <p className="text-xs leading-snug text-soft">Ce qui cartonne, petit ou gros compte.</p>
        </div>
        <Link href="/en-feu" className="shrink-0 text-[13px] font-semibold text-neon">Tout voir</Link>
      </div>

      {first && (
        <Link
          href={`/en-feu#post-${first.post.id}`}
          className="relative flex items-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-br from-blood via-[#a0136e] to-purple p-4 text-white"
        >
          <span className="shrink-0 rounded-full bg-white/25 p-[2.5px]">
            <Avatar name={first.post.author.displayName} url={first.post.author.avatarUrl} size={56} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-white/85">🏆 Pépite n°1 de la semaine</span>
            <span className="block break-words font-display text-lg font-bold leading-tight">{first.post.author.displayName}</span>
            <span className="line-clamp-2 block break-words text-[13px] text-white/85">« {first.post.title} »</span>
            <span className="mt-0.5 block text-[11px] text-white/80">
              {compact(reactions(first.post))} réactions · {compact(first.post.viewCount)} lectures · {first.post.author.followersCount} abonnés
            </span>
          </span>
        </Link>
      )}

      <ol className="flex flex-col gap-2">
        {top.map((t) => (
          <li key={t.post.id}>
            <Link href={`/en-feu#post-${t.post.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 px-3 py-2.5">
              <span className="w-6 shrink-0 text-center font-mono text-sm font-bold text-neon">{t.rank}</span>
              <Avatar name={t.post.author.displayName} url={t.post.author.avatarUrl} size={40} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words text-sm font-semibold leading-snug">{t.post.title}</span>
                <span className="block break-words text-xs text-soft">
                  {t.post.author.displayName} · {categoryLabel(t.post.author.category)}
                </span>
              </span>
              <span className="shrink-0 text-right text-[11px] leading-tight text-mute">
                <span className="block font-semibold text-ink">🔥 {compact(reactions(t.post))}</span>
                {compact(t.post.viewCount)} lect.
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
