import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connectPayments, signOut } from "@/app/actions";
import { BadgeList } from "@/components/BadgeList";
import { DemoBadges } from "@/components/DemoBadges";
import { DemoReposts } from "@/components/DemoReposts";
import { LegalLinks } from "@/components/LegalLinks";
import { Loading, PageTitle, primaryButton, secondaryButton } from "@/components/ui";
import { isDemo, isStripeConfigured } from "@/lib/config";
import { DEMO_CREATORS, DEMO_POSTS } from "@/lib/demo-data";
import { getBadges, getViewer } from "@/lib/data";
import { categoryLabel } from "@/lib/types";

export const metadata: Metadata = { title: "Mon profil" };

export default function ProfilePage() {
  return (
    <>
      <Suspense fallback={<Loading />}>
        <Me />
      </Suspense>
      <LegalLinks className="mt-10" />
    </>
  );
}

async function Me() {
  if (isDemo) {
    return (
      <div className="flex flex-col gap-4">
        <PageTitle sub="Compte gratuit. Plus tu découvres un artiste tôt, plus ton badge a de la valeur.">Mon profil</PageTitle>
        <Link href="/profil/reservations" className={secondaryButton}>Mes réservations et achats</Link>
        <Link href="/profil/parrainage" className={secondaryButton}>Programme Parrains</Link>
        <Link href="/admin/signalements" className={secondaryButton}>Modération (admin)</Link>
        <h2 className="font-display text-lg font-bold">Mes badges de dénicheur</h2>
        <DemoBadges creators={DEMO_CREATORS.map((c) => ({ id: c.id, handle: c.handle, displayName: c.displayName }))} />
        <h2 className="font-display text-lg font-bold">Mes republications</h2>
        <DemoReposts
          posts={DEMO_POSTS.map((p) => ({ id: p.id, title: p.title, authorName: p.author.displayName, authorHandle: p.author.handle }))}
        />
        <p className="text-xs text-mute">Mode démo : les comptes s&apos;activent une fois Supabase branché (voir le README).</p>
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
  const creator = p.accountType === "creator";
  const badges = await getBadges(viewer.id);

  return (
    <div className="flex flex-col gap-5">
      <PageTitle sub={creator ? `${categoryLabel(p.category)} · ${p.city}` : "Découvreur"}>{p.displayName}</PageTitle>
      <div className="grid grid-cols-2 gap-2.5">
        {creator && <Link href={`/c/${p.handle}`} className={secondaryButton}>Voir mon profil</Link>}
        <Link href="/profil/modifier" className={secondaryButton}>Modifier</Link>
        <Link href="/profil/reservations" className={secondaryButton}>Réservations et achats</Link>
        {creator && <Link href="/profil/parrainage" className={secondaryButton}>Parrains</Link>}
      </div>

      {p.isAdmin && <Link href="/admin/signalements" className={secondaryButton}>Modération</Link>}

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

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-bold">Mes badges de dénicheur</h2>
        <BadgeList badges={badges} />
      </section>

      <form action={signOut}>
        <button type="submit" className={`${secondaryButton} w-full text-soft`}>Se déconnecter</button>
      </form>
    </div>
  );
}
