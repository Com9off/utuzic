import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PublishForm } from "@/components/PublishForm";
import { ErrorNote, Loading, PageTitle, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getViewer, searchCreators } from "@/lib/data";

export const metadata: Metadata = { title: "Publier" };

export default function PublishPage(props: PageProps<"/publier">) {
  return (
    <div className="flex flex-col gap-5">
      <PageTitle sub="Filme un freestyle, ajoute ton son enregistré ou ton clip, et crédite ceux qui ont bossé dessus.">
        Appuie sur REC
      </PageTitle>
      <Suspense fallback={<Loading />}>
        <Publish searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Publish({ searchParams }: { searchParams: PageProps<"/publier">["searchParams"] }) {
  const [viewer, sp, creators] = await Promise.all([getViewer(), searchParams, searchCreators({})]);
  const suggestions = creators.map((c) => ({ handle: c.handle, name: c.displayName }));
  if (isDemo) {
    return (
      <>
        <p className="rounded-2xl border border-purple bg-purple/15 p-4 text-sm">
          Mode démo : tu peux voir le formulaire, la publication s&apos;active une fois Supabase branché.
        </p>
        <fieldset disabled className="opacity-70">
          <PublishForm suggestions={suggestions} />
        </fieldset>
      </>
    );
  }
  if (!viewer) return <Link href="/connexion" className={primaryButton}>Se connecter pour publier</Link>;
  if (viewer.profile?.accountType !== "creator") {
    return <p className="text-sm text-soft">La publication est réservée aux comptes créateurs. Tu peux passer en compte créateur depuis ton profil.</p>;
  }
  return (
    <>
      <ErrorNote message={sp.erreur} />
      <PublishForm suggestions={suggestions.filter((s) => s.handle !== viewer.profile?.handle)} />
    </>
  );
}
