import Link from "next/link";
import { Suspense } from "react";
import { LegalLinks } from "@/components/LegalLinks";
import { Logo } from "@/components/Logo";
import { isDemo } from "@/lib/config";
import { cleanCode } from "@/lib/referral";

export default function Home(props: PageProps<"/">) {
  const creatorHref = isDemo ? "/decouvrir" : "/connexion?type=creator";
  const discoverHref = isDemo ? "/decouvrir" : "/connexion?type=discoverer";
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-between px-6 pb-10 pt-18">
      <div className="flex flex-col gap-4">
        <div className="mb-5">
          <Logo size="lg" rec />
        </div>
        <Suspense>
          <Invited searchParams={props.searchParams} />
        </Suspense>
        <h1 className="font-display text-3xl font-bold leading-tight">Le réseau 100 % musique.</h1>
        <p className="leading-relaxed text-soft">
          Trouve ton beatmaker, ton studio, ton clippeur, partout en France. Ou découvre les pépites avant tout le monde.
        </p>
      </div>
      <div className="mt-12 flex flex-col gap-3">
        <Link href={creatorHref} className="grad-blue flex flex-col gap-1 rounded-3xl px-5 py-4 text-white">
          <span className="font-display text-xl font-bold">Je crée</span>
          <span className="text-[13px] leading-snug">
            Artiste, beatmaker, studio, clippeur, graphiste, manager. Profil, portfolio et réservations.
          </span>
        </Link>
        <Link href={discoverHref} className="flex flex-col gap-1 rounded-3xl border border-line-strong bg-surface/85 px-5 py-4">
          <span className="font-display text-xl font-bold">Je découvre</span>
          <span className="text-[13px] leading-snug text-soft">
            Gratuit. Écoute, suis les artistes et gagne tes badges de dénicheur.
          </span>
        </Link>
        {!isDemo && (
          <Link href="/connexion" className="mt-2 text-center text-sm text-soft underline-offset-4 hover:underline">
            J&apos;ai déjà un compte
          </Link>
        )}
      </div>
      <LegalLinks className="mt-auto pb-6 pt-10" />
    </main>
  );
}

/** Bandeau quand on arrive par le lien d'un Parrain (le code est gardé 30 jours). */
async function Invited({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const code = cleanCode(typeof sp.parrain === "string" ? sp.parrain : null);
  if (!code) return null;
  return (
    <p className="self-start rounded-full border border-neon/50 bg-purple/15 px-3.5 py-1.5 text-[13px]">
      Invité par un Parrain UTUZIC · code <span className="font-mono font-bold text-neon">{code}</span>
    </p>
  );
}
