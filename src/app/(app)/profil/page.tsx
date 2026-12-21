import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { connectPayments, signOut } from "@/app/actions";
import { Avatar } from "@/components/Avatar";
import { BadgeList } from "@/components/BadgeList";
import { DemoBadges } from "@/components/DemoBadges";
import { DemoReposts } from "@/components/DemoReposts";
import { DemoRoleSwitcher } from "@/components/DemoRoleSwitcher";
import { LegalLinks } from "@/components/LegalLinks";
import { PlaylistView } from "@/components/PlaylistView";
import { PostTile } from "@/components/PostTile";
import { ProBadge } from "@/components/ProBadge";
import { ShareProfile } from "@/components/ShareProfile";
import { ThemePicker } from "@/components/ThemePicker";
import { Loading, PageTitle, primaryButton, secondaryButton } from "@/components/ui";
import { isDemo, isStripeConfigured } from "@/lib/config";
import { DEMO_CREATORS, DEMO_POSTS } from "@/lib/demo-data";
import { asDemoRole, DEMO_ROLE_COOKIE } from "@/lib/demo-role";
import { getBadges, getCreator, getCreditedPosts, getPlaylist, getRepostedPosts, getViewer } from "@/lib/data";
import { euros } from "@/lib/money";
import { categoryLabel, type Creator, type Post } from "@/lib/types";

export const metadata: Metadata = { title: "Mon profil" };

export default function ProfilePage(props: PageProps<"/profil">) {
  return (
    <>
      <Suspense fallback={<Loading />}>
        <Me searchParams={props.searchParams} />
      </Suspense>
      <LegalLinks className="mt-10" />
    </>
  );
}

type Me = {
  displayName: string;
  handle: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  category: string | null;
  city: string;
  bio: string;
  isPro: boolean;
  isAdmin: boolean;
  kind: "creator" | "discoverer";
};

async function Me({ searchParams }: { searchParams: PageProps<"/profil">["searchParams"] }) {
  const sp = await searchParams;
  const tab = typeof sp.onglet === "string" ? sp.onglet : "";

  if (isDemo) {
    const role = asDemoRole((await cookies()).get(DEMO_ROLE_COOKIE)?.value);
    const demoBadges = <DemoBadges creators={DEMO_CREATORS.map((c) => ({ id: c.id, handle: c.handle, displayName: c.displayName }))} />;
    const demoReposts = (
      <DemoReposts posts={DEMO_POSTS.map((p) => ({ id: p.id, title: p.title, authorName: p.author.displayName, authorHandle: p.author.handle }))} />
    );
    const creator = role === "createur" || role === "pro" ? DEMO_CREATORS.find((c) => c.handle === (role === "pro" ? "le-hangar-studio" : "tiago")) ?? null : null;
    const me: Me = creator
      ? { ...creatorIdentity(creator), isAdmin: false }
      : role === "admin"
        ? { displayName: "Clement", handle: "clement", avatarUrl: null, coverUrl: null, category: null, city: "Équipe UTUZIC", bio: "Compte admin : modération des signalements et validation des pros.", isPro: false, isAdmin: true, kind: "discoverer" }
        : { displayName: "Léa", handle: "lea", avatarUrl: null, coverUrl: null, category: null, city: "Lyon", bio: "Je chine les pépites avant tout le monde 🎧", isPro: false, isAdmin: false, kind: "discoverer" };
    return (
      <div className="flex flex-col gap-4">
        <ProfileView
          me={me}
          creator={creator}
          credited={creator ? await getCreditedPosts(creator.id, creator.handle) : []}
          badges={demoBadges}
          reposts={demoReposts}
          playlist={<PlaylistView demo posts={DEMO_POSTS} />}
          tab={tab}
          demo
          switcher={<DemoRoleSwitcher current={role} />}
        />
      </div>
    );
  }

  const viewer = await getViewer();
  if (!viewer) {
    return (
      <div className="flex flex-col gap-4">
        <PageTitle sub="Crée ton compte pour suivre les artistes, garder tes badges et réserver.">Mon profil</PageTitle>
        <Link href="/connexion" className={primaryButton}>Se connecter ou s&apos;inscrire</Link>
      </div>
    );
  }
  if (!viewer.profile) {
    return (
      <div className="flex flex-col gap-4">
        <PageTitle sub="Il te reste à choisir ton nom et ton type de compte.">Bienvenue</PageTitle>
        <Link href="/bienvenue" className={primaryButton}>Terminer mon profil</Link>
      </div>
    );
  }

  const p = viewer.profile;
  const creator = p.accountType === "creator" ? await getCreator(p.handle) : null;
  const [badges, credited, reposted, playlist] = await Promise.all([
    getBadges(viewer.id),
    creator ? getCreditedPosts(creator.id, creator.handle) : Promise.resolve([] as Post[]),
    getRepostedPosts(viewer.id, p.handle),
    getPlaylist(viewer.id),
  ]);
  const me: Me = creator
    ? { ...creatorIdentity(creator), isAdmin: p.isAdmin }
    : { displayName: p.displayName, handle: p.handle, avatarUrl: p.avatarUrl, coverUrl: p.coverUrl, category: null, city: p.city, bio: p.bio, isPro: false, isAdmin: p.isAdmin, kind: "discoverer" };

  return (
    <div className="flex flex-col gap-4">
      <ProfileView
        me={me}
        creator={creator}
        credited={credited}
        badges={<BadgeList badges={badges} />}
        reposts={
          reposted.length === 0 ? (
            <p className="text-sm text-soft">Republie une pépite depuis le fil pour la faire découvrir à tes abonnés.</p>
          ) : (
            <Grid posts={reposted} />
          )
        }
        playlist={<PlaylistView demo={false} posts={playlist} />}
        tab={tab}
        demo={false}
        footer={
          <>
            {creator && isStripeConfigured && (
              <form action={connectPayments} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/85 p-4">
                <p className="text-sm font-semibold">{p.stripeAccountId ? "Paiements" : "Recevoir tes paiements"}</p>
                <p className="text-[13px] text-soft">
                  {p.stripeAccountId
                    ? "Ton compte de paiement est relié. Tu peux mettre à jour tes infos bancaires."
                    : "Active les paiements pour qu'on puisse te réserver en ligne. L'inscription se fait chez Stripe, notre prestataire de paiement."}
                </p>
                <button type="submit" className={primaryButton}>{p.stripeAccountId ? "Gérer mes paiements" : "Activer les paiements"}</button>
              </form>
            )}
            <form action={signOut}>
              <button type="submit" className={`${secondaryButton} w-full text-soft`}>Se déconnecter</button>
            </form>
          </>
        }
      />
    </div>
  );
}

function creatorIdentity(c: Creator) {
  return {
    displayName: c.displayName, handle: c.handle, avatarUrl: c.avatarUrl, coverUrl: c.coverUrl, category: c.category,
    city: c.city, bio: c.bio, isPro: c.isPro, kind: "creator" as const,
  };
}

/** Mon profil, façon Instagram : couverture, photo, chiffres, puis mes contenus en onglets. */
function ProfileView({
  me, creator, credited, badges, reposts, playlist, tab, demo, switcher, footer,
}: {
  me: Me;
  creator: Creator | null;
  credited: Post[];
  badges: ReactNode;
  reposts: ReactNode;
  playlist: ReactNode;
  tab: string;
  demo: boolean;
  switcher?: ReactNode;
  footer?: ReactNode;
}) {
  const isCreator = me.kind === "creator" && creator;
  const tabs = isCreator
    ? [
        { key: "", label: "Publications" },
        { key: "credite", label: "Crédits" },
        { key: "services", label: "Services" },
        { key: "playlist", label: "Playlist" },
        { key: "badges", label: "Badges" },
      ]
    : [
        { key: "", label: "Badges" },
        { key: "republications", label: "Republications" },
        { key: "playlist", label: "Playlist" },
      ];
  const active = tabs.some((t) => t.key === tab) ? tab : "";
  const posts: Post[] = creator ? creator.works.map((w) => ({ ...w, author: creator })) : [];
  const rating = creator?.profile?.rating;
  const cover = me.coverUrl
    ? { backgroundImage: `linear-gradient(to bottom, rgba(7,6,11,0.2), rgba(7,6,11,0.55)), url(${me.coverUrl})` }
    : creator?.profile
      ? { backgroundImage: `radial-gradient(120% 140% at 90% 0%, ${creator.profile.banner[0]}, ${creator.profile.banner[1]} 70%)` }
      : { backgroundImage: "radial-gradient(120% 140% at 90% 0%, #3a0d6b, #0e0a1f 70%)" };

  return (
    <>
      <section className="-mx-5 -mt-5 flex flex-col gap-3 border-b border-line bg-surface/85 px-5 pb-5">
        <div className="-mx-5 aspect-[3/1] min-h-28 bg-cover bg-center" style={cover} />
        <div className="-mt-14 flex items-end justify-between gap-3">
          <span className="rounded-full bg-night p-1">
            <Avatar name={me.displayName} url={me.avatarUrl} size={88} />
          </span>
          {isCreator && (
            <Link href={`/c/${me.handle}`} className="mb-1 text-[13px] font-semibold text-neon">Voir comme les autres ›</Link>
          )}
        </div>
        <div>
          <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-2xl font-bold">
            {me.displayName}
            {isCreator ? (
              <ProBadge pro={me.isPro} />
            ) : (
              <span className="rounded-full border border-line-strong px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-soft">Découvreur</span>
            )}
            {me.isAdmin && <span className="rounded-full bg-blood px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Admin</span>}
          </h1>
          <p className="text-[13px] text-soft">
            @{me.handle}
            {isCreator ? ` · ${categoryLabel(me.category)}` : ""}
            {me.city ? ` · ${me.city}` : ""}
          </p>
        </div>
        {isCreator && (
          <dl className="grid grid-cols-3 gap-2 text-center">
            <Stat value={creator.followersCount.toLocaleString("fr-FR")} label="abonnés" />
            <Stat value={String(posts.length)} label="publications" />
            <Stat value={rating ? `★ ${rating.average.toLocaleString("fr-FR")}` : "—"} label={rating ? `${rating.count} avis` : "pas encore d'avis"} />
          </dl>
        )}
        {me.bio && <p className="text-sm leading-relaxed text-soft">{me.bio}</p>}
        <div className="grid grid-cols-2 gap-2">
          {demo ? (
            <span className={`${secondaryButton} min-h-10 cursor-not-allowed text-sm opacity-60`} title="S'active avec les vrais comptes">
              Modifier le profil
            </span>
          ) : (
            <Link href="/profil/modifier" className={`${secondaryButton} min-h-10 text-sm`}>Modifier le profil</Link>
          )}
          <ShareProfile handle={me.handle} name={me.displayName} />
        </div>
      </section>

      {switcher}

      <nav aria-label="Mes contenus" className="-mx-5 flex border-b border-line px-5">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.key ? `/profil?onglet=${t.key}` : "/profil"}
            scroll={false}
            aria-current={active === t.key ? "page" : undefined}
            className={`flex min-h-11 flex-1 items-center justify-center whitespace-nowrap border-b-2 px-0.5 text-[11.5px] font-semibold min-[360px]:px-1 min-[360px]:text-[13px] ${
              active === t.key ? "border-ink text-ink" : "border-transparent text-mute"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {isCreator && active === "" &&
        (posts.length === 0 ? (
          <Empty>Pas encore de publication. Appuie sur REC pour ta première prise.</Empty>
        ) : (
          <Grid posts={posts} />
        ))}
      {isCreator && active === "credite" &&
        (credited.length === 0 ? (
          <Empty>Quand un artiste te crédite (prod, mix, clip…), sa publication apparaît ici.</Empty>
        ) : (
          <Grid posts={credited} />
        ))}
      {isCreator && active === "services" &&
        (creator.services.length === 0 ? (
          <Empty>Ajoute tes services et tes tarifs pour qu&apos;on puisse te réserver.</Empty>
        ) : (
          <ul className="flex flex-col gap-2">
            {creator.services.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface/85 p-3.5">
                <span className="min-w-0">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="text-xs text-soft">{s.remoteOk ? "Sur place ou à distance" : "Sur place"}</span>
                </span>
                <span className="shrink-0 text-right font-semibold">
                  {euros(s.priceCents)}
                  {s.unit && <span className="block text-[11px] font-normal text-mute">{s.unit}</span>}
                </span>
              </li>
            ))}
          </ul>
        ))}
      {((isCreator && active === "badges") || (!isCreator && active === "")) && (
        <section className="flex flex-col gap-2">
          <p className="text-xs text-soft">Les artistes que tu as découverts tôt. Ton badge garde le nombre d&apos;abonnés du jour où tu les as suivis, à vie.</p>
          {badges}
        </section>
      )}
      {!isCreator && active === "republications" && reposts}
      {active === "playlist" && playlist}

      <nav aria-label="Mon compte" className="mt-2 flex flex-col overflow-hidden rounded-2xl border border-line bg-surface/85">
        <MenuLink href="/profil?onglet=playlist" icon="🎧" label="Ma playlist" />
        <MenuLink href="/profil/reservations" icon="📅" label="Réservations et achats" />
        {isCreator && <MenuLink href="/profil/parrainage" icon="🤝" label="Programme Parrains" />}
        {isCreator && creator.category === "beatmaker" && <MenuLink href={demo ? "/instrus" : "/profil/modifier"} icon="🎹" label="Ma boutique d'instrus" />}
        {isCreator && !me.isPro && !demo && <MenuLink href="/profil/modifier" icon="✓" label="Devenir pro vérifié (SIRET)" />}
        {me.isAdmin && <MenuLink href="/admin/signalements" icon="🛡️" label="Modération" />}
        <MenuLink href="/notifications" icon="🔔" label="Notifications" />
      </nav>
      <ThemePicker />
      {footer}
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-[11px] text-mute">{label}</dt>
      <dd className="font-display text-lg font-bold">{value}</dd>
    </div>
  );
}

function Grid({ posts }: { posts: Post[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {posts.map((p) => (
        <li key={p.id}>
          <PostTile post={p} />
        </li>
      ))}
    </ul>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line-strong p-4 text-sm text-soft">{children}</p>;
}

function MenuLink({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link href={href} className="flex min-h-12 items-center gap-3 border-b border-line px-4 text-sm last:border-b-0">
      <span aria-hidden="true" className="w-5 text-center">{icon}</span>
      <span className="flex-1">{label}</span>
      <span aria-hidden="true" className="text-mute">›</span>
    </Link>
  );
}
