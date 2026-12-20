import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { startConversation } from "@/app/actions";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { Credits } from "@/components/Credits";
import { Media } from "@/components/Media";
import { PostCard } from "@/components/PostCard";
import { BackLink, Loading, secondaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getCreator, getCreditedPosts, getViewer, isFollowing } from "@/lib/data";
import { euros } from "@/lib/money";
import { categoryLabel } from "@/lib/types";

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
  const credited = await getCreditedPosts(creator.id, creator.handle);

  return (
    <div className="flex flex-col gap-6">
      <title>{`${creator.displayName} · UTUZIC`}</title>
      <section className="-mx-5 -mt-5 flex flex-col gap-4 border-b border-line bg-surface/85 px-5 pb-6 pt-2">
        <BackLink href="/decouvrir">Découvrir</BackLink>
        <div className="flex items-center gap-4">
          <Avatar name={creator.displayName} url={creator.avatarUrl} size={76} />
          <div>
            <h1 className="font-display text-2xl font-bold">{creator.displayName}</h1>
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
      </section>

      <section className="flex flex-col gap-3">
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
          <article key={w.id} className="flex flex-col gap-2.5">
            <Media work={w} />
            {w.caption && <p className="text-sm text-soft">{w.caption}</p>}
            <Credits credits={w.credits} />
          </article>
        ))}
      </section>

      {credited.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-bold">Crédité sur</h2>
          <p className="-mt-2 text-[13px] text-soft">Les sons et vidéos d&apos;autres créateurs sur lesquels {creator.displayName} a travaillé.</p>
          {credited.map((p) => (
            <PostCard key={p.id} post={p} following={false} demo={isDemo} showFollow={false} />
          ))}
        </section>
      )}
    </div>
  );
}
