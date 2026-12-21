import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { startConversation } from "@/app/actions";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { BeatRow } from "@/components/BeatRow";
import { PostCard } from "@/components/PostCard";
import { ProBadge } from "@/components/ProBadge";
import { ReportButton } from "@/components/ReportButton";
import { BackLink, Loading, secondaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getBeats, getCreator, getCreditedPosts, getLikedIds, getPlaylistIds, getRepostedIds, getRepostedPosts, getTrending, getViewer, isFollowing } from "@/lib/data";
import { euros } from "@/lib/money";
import { pepiteOfWeek } from "@/lib/trending";
import { categoryLabel, isHourly } from "@/lib/types";

export default function CreatorPage(props: PageProps<"/c/[handle]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Profile params={props.params} />
    </Suspense>
  );
}

async function Profile({ params }: { params: PageProps<"/c/[handle]">["params"] }) {
  const { handle } = await params;
  const [creator, viewer] = await Promise.all([getCreator(handle), getViewer()]);
  if (!creator) notFound();
  const isMe = viewer?.id === creator.id;
  const following = viewer && !isMe ? await isFollowing(viewer.id, creator.id) : false;
  const [credited, repostedPosts, likedIds, myReposts, beats, ranked, playlistIds] = await Promise.all([
    getCreditedPosts(creator.id, creator.handle),
    getRepostedPosts(creator.id, creator.handle),
    viewer ? getLikedIds(viewer.id) : Promise.resolve([] as string[]),
    viewer ? getRepostedIds(viewer.id) : Promise.resolve([] as string[]),
    creator.category === "beatmaker" ? getBeats({ creatorId: creator.id }) : Promise.resolve([]),
    getTrending(),
    viewer ? getPlaylistIds(viewer.id) : Promise.resolve([] as string[]),
  ]);
  const inPlaylist = new Set(playlistIds);
  const isTopPepite = pepiteOfWeek(ranked)?.post.author.id === creator.id;
  const heat = new Map(ranked.slice(0, 10).map((t) => [t.post.id, t.rank]));
  const liked = new Set(likedIds);
  const reposted = new Set(myReposts);
  const mainService = creator.services.find(isHourly) ?? creator.services[0];
  const p = creator.profile;

  return (
    <div className="flex flex-col gap-6">
      <title>{`${creator.displayName} · UTUZIC`}</title>
      <section className="-mx-5 -mt-5 flex flex-col gap-4 border-b border-line bg-surface/85 px-5 pb-6">
        <div
          className={`-mx-5 bg-cover bg-center px-5 pt-1 ${creator.coverUrl ? "aspect-[3/1] min-h-28" : "h-28"} ${
            p || creator.coverUrl ? "" : creator.category === "studio" || creator.category === "clippeur" ? "grad-red" : "grad-blue"
          }`}
          style={
            creator.coverUrl
              ? { backgroundImage: `linear-gradient(to bottom, rgba(7,6,11,0.35), rgba(7,6,11,0) 40%, rgba(7,6,11,0.55)), url(${creator.coverUrl})` }
              : p
                ? { backgroundImage: `radial-gradient(120% 140% at 90% 0%, ${p.banner[0]}, ${p.banner[1]} 70%)` }
                : { backgroundImage: "radial-gradient(120% 140% at 90% 0%, #3a0d6b, #0e0a1f 70%)" }
          }
        >
          <div className="relative">
            <span aria-hidden="true" className="absolute right-0 top-3 flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 font-mono text-[11px] text-white">
              <span className="rec-dot size-2 rounded-full bg-rec" /> {categoryLabel(creator.category).toUpperCase()}
            </span>
            <BackLink href="/decouvrir">Découvrir</BackLink>
          </div>
        </div>
        <div className="-mt-16 flex flex-col gap-2">
          <span className="self-start rounded-full bg-night p-1">
            <Avatar name={creator.displayName} url={creator.avatarUrl} size={84} />
          </span>
          <div>
            <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-2xl font-bold">
              {creator.displayName}
              <ProBadge pro={creator.isPro} />
            </h1>
            <p className="text-[13px] text-soft">{categoryLabel(creator.category)} · {creator.city}</p>
            <p className="text-[13px] text-neon">{creator.remote ? "À distance possible" : "Sur place"}</p>
            {isTopPepite && (
              <Link href="/en-feu" className="mt-1.5 inline-flex rounded-full bg-gradient-to-r from-blood to-purple px-2.5 py-1 text-[11px] font-bold text-white">
                🏆 Pépite n°1 de la semaine
              </Link>
            )}
          </div>
        </div>
        {creator.bio && <p className="text-sm leading-relaxed text-soft">{creator.bio}</p>}
        {p && p.tags.length > 0 && (
          <ul aria-label="Styles" className="-mt-1 flex flex-wrap gap-1.5">
            {p.tags.map((t) => (
              <li key={t} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-soft">{t}</li>
            ))}
          </ul>
        )}
        <dl className="flex flex-wrap gap-x-6 gap-y-3">
          <div>
            <dt className="sr-only">Abonnés</dt>
            <dd className="font-display text-lg font-bold">{creator.followersCount.toLocaleString("fr-FR")}</dd>
            <dd className="text-xs text-mute">abonnés</dd>
          </div>
          <div>
            <dt className="sr-only">Réalisations</dt>
            <dd className="font-display text-lg font-bold">{creator.works.length}</dd>
            <dd className="text-xs text-mute">publications</dd>
          </div>
          {p?.rating && (
            <div>
              <dt className="sr-only">Note</dt>
              <dd className="flex items-center gap-1 font-display text-lg font-bold">
                <span aria-hidden="true" className="text-[#ffc542]">★</span>
                {p.rating.average.toLocaleString("fr-FR")}
              </dd>
              <dd className="text-xs text-mute">{p.rating.count} avis</dd>
            </div>
          )}
          {p && p.completedJobs > 0 && (
            <div>
              <dt className="sr-only">Prestations réalisées</dt>
              <dd className="font-display text-lg font-bold">{p.completedJobs}</dd>
              <dd className="text-xs text-mute">{p.completedJobs > 1 ? "prestations" : "prestation"}</dd>
            </div>
          )}
        </dl>
        {p && (
          <p className="-mt-1 text-xs text-mute">
            Répond en {p.responseTime} · Membre depuis {memberSince(p.memberSince)}
          </p>
        )}
        {isMe ? (
          <Link href="/profil/modifier" className={secondaryButton}>Modifier mon profil</Link>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <FollowButton
              wide
              creatorId={creator.id}
              creatorName={creator.displayName}
              followersCount={creator.followersCount}
              initialFollowing={following}
              demo={isDemo}
            />
            <form action={startConversation}>
              <input type="hidden" name="other_id" value={creator.id} />
              <button type="submit" className={`${secondaryButton} w-full`}>Contacter</button>
            </form>
          </div>
        )}
        {!isMe && mainService && (
          <Link href={`/reserver/${mainService.id}`} className="grad-red flex min-h-13 items-center justify-center gap-2 rounded-2xl text-base font-bold text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            {creator.category === "studio" || creator.category === "beatmaker" ? "Réserver une séance" : "Réserver"}
          </Link>
        )}
        {!isMe && beats.length > 0 && (
          <a href="#instrus" className={secondaryButton}>Écouter et acheter ses instrus</a>
        )}
      </section>

      {beats.length > 0 && (
        <section id="instrus" className="flex scroll-mt-4 flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Instrus à vendre</h2>
          {beats.map((b) => (
            <BeatRow key={b.id} beat={b} showCreator={false} />
          ))}
        </section>
      )}

      <section id="services" className="flex scroll-mt-4 flex-col gap-3">
        <h2 className="font-display text-lg font-bold">Services et tarifs</h2>
        {creator.services.length === 0 && <p className="text-sm text-mute">Pas encore de service en ligne.</p>}
        {creator.services.map((s) => (
          <div key={s.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{s.title}</p>
              <p className="text-[13px] text-soft">
                {euros(s.priceCents)} {s.unit} {s.remoteOk && <span className="text-neon">· à distance</span>}
              </p>
            </div>
            {!isMe && (
              <Link href={`/reserver/${s.id}`} className="grad-blue inline-flex min-h-10 items-center rounded-xl px-3.5 text-[13px] font-semibold text-white">
                Réserver
              </Link>
            )}
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Publications</h2>
          {isMe && (
            <Link href="/publier" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-line-strong px-3 text-[13px] font-semibold">
              <span aria-hidden="true" className="size-2 rounded-full bg-rec" /> Publier
            </Link>
          )}
        </div>
        {creator.works.length === 0 && <p className="text-sm text-mute">Rien de publié pour l&apos;instant.</p>}
        {creator.works.map((w) => (
          <PostCard key={w.id} post={{ ...w, author: creator }} following={false} liked={liked.has(w.id)} inPlaylist={inPlaylist.has(w.id)} reposted={reposted.has(w.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showAuthor={false} heatRank={heat.get(w.id)} />
        ))}
      </section>

      {p && p.reviews.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Avis clients</h2>
          <ul className="flex flex-col gap-2.5">
            {p.reviews.map((r) => (
              <li key={`${r.authorName}-${r.createdAt}`} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface/85 p-4">
                <div className="flex items-center justify-between gap-2">
                  {r.authorHandle ? (
                    <Link href={`/c/${r.authorHandle}`} className="text-sm font-semibold">{r.authorName}</Link>
                  ) : (
                    <span className="text-sm font-semibold">{r.authorName}</span>
                  )}
                  <span className="text-sm text-[#ffc542]" aria-label={`${r.rating} sur 5`}>
                    {"★".repeat(Math.round(r.rating))}
                    <span className="text-line-strong">{"★".repeat(5 - Math.round(r.rating))}</span>
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-soft">{r.text}</p>
                <p className="text-xs text-mute">{r.service} · {new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {credited.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Crédité sur</h2>
          <p className="-mt-2 text-[13px] text-soft">Les sons et vidéos d&apos;autres créateurs sur lesquels {creator.displayName} a travaillé.</p>
          {credited.map((p) => (
            <PostCard key={p.id} post={p} following={false} liked={liked.has(p.id)} inPlaylist={inPlaylist.has(p.id)} reposted={reposted.has(p.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showFollow={false} />
          ))}
        </section>
      )}

      {repostedPosts.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Republié</h2>
          <p className="-mt-2 text-[13px] text-soft">Les pépites que {creator.displayName} a choisi de mettre en avant.</p>
          {repostedPosts.map((p) => (
            <PostCard key={p.id} post={p} following={false} liked={liked.has(p.id)} inPlaylist={inPlaylist.has(p.id)} reposted={reposted.has(p.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showFollow={false} />
          ))}
        </section>
      )}
      {!isMe && (
        <div className="flex items-center justify-center gap-1 text-xs text-mute">
          <ReportButton target="profile" targetId={creator.id} label="ce profil" demo={isDemo} signedIn={Boolean(viewer?.profile)} />
          Signaler ce profil
        </div>
      )}
    </div>
  );
}

const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
function memberSince(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[(m || 1) - 1]} ${y}`;
}
