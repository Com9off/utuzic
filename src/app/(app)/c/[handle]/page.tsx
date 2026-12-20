import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { startConversation } from "@/app/actions";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { BeatRow } from "@/components/BeatRow";
import { PostCard } from "@/components/PostCard";
import { ProBadge } from "@/components/ProBadge";
import { BackLink, Loading, secondaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getBeats, getCreator, getCreditedPosts, getLikedIds, getRepostedIds, getRepostedPosts, getViewer, isFollowing } from "@/lib/data";
import { euros } from "@/lib/money";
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
  const [credited, repostedPosts, likedIds, myReposts, beats] = await Promise.all([
    getCreditedPosts(creator.id, creator.handle),
    getRepostedPosts(creator.id, creator.handle),
    viewer ? getLikedIds(viewer.id) : Promise.resolve([] as string[]),
    viewer ? getRepostedIds(viewer.id) : Promise.resolve([] as string[]),
    creator.category === "beatmaker" ? getBeats({ creatorId: creator.id }) : Promise.resolve([]),
  ]);
  const liked = new Set(likedIds);
  const reposted = new Set(myReposts);
  const mainService = creator.services.find(isHourly) ?? creator.services[0];

  return (
    <div className="flex flex-col gap-6">
      <title>{`${creator.displayName} · UTUZIC`}</title>
      <section className="-mx-5 -mt-5 flex flex-col gap-4 border-b border-line bg-surface/85 px-5 pb-6">
        <div className={`-mx-5 h-28 px-5 pt-1 ${creator.category === "studio" || creator.category === "clippeur" ? "grad-red" : "grad-blue"}`}>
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
            <h1 className="flex items-center gap-2 font-display text-2xl font-bold">
              {creator.displayName}
              <ProBadge pro={creator.isPro} />
            </h1>
            <p className="text-[13px] text-soft">{categoryLabel(creator.category)} · {creator.city}</p>
            <p className="text-[13px] text-neon">{creator.remote ? "À distance possible" : "Sur place"}</p>
          </div>
        </div>
        {creator.bio && <p className="text-sm leading-relaxed text-soft">{creator.bio}</p>}
        <dl className="flex gap-6">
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
        </dl>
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
          <PostCard key={w.id} post={{ ...w, author: creator }} following={false} liked={liked.has(w.id)} reposted={reposted.has(w.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showAuthor={false} />
        ))}
      </section>

      {credited.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Crédité sur</h2>
          <p className="-mt-2 text-[13px] text-soft">Les sons et vidéos d&apos;autres créateurs sur lesquels {creator.displayName} a travaillé.</p>
          {credited.map((p) => (
            <PostCard key={p.id} post={p} following={false} liked={liked.has(p.id)} reposted={reposted.has(p.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showFollow={false} />
          ))}
        </section>
      )}

      {repostedPosts.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Republié</h2>
          <p className="-mt-2 text-[13px] text-soft">Les pépites que {creator.displayName} a choisi de mettre en avant.</p>
          {repostedPosts.map((p) => (
            <PostCard key={p.id} post={p} following={false} liked={liked.has(p.id)} reposted={reposted.has(p.id)} viewerId={viewer?.id} demo={isDemo} signedIn={Boolean(viewer?.profile)} showFollow={false} />
          ))}
        </section>
      )}
    </div>
  );
}
