import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { ProfileForm } from "@/components/ProfileForm";
import { ErrorNote } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getViewer } from "@/lib/data";

export const metadata: Metadata = { title: "Bienvenue" };

export default function WelcomePage(props: PageProps<"/bienvenue">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 pb-16 pt-12">
      <Logo size="md" />
      <h1 className="font-display text-3xl font-bold">Bienvenue sur UTUZIC</h1>
      <Suspense>
        <Welcome searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Welcome({ searchParams }: { searchParams: PageProps<"/bienvenue">["searchParams"] }) {
  if (isDemo) redirect("/decouvrir");
  const [viewer, sp] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) redirect("/connexion");
  if (viewer.profile) redirect("/profil");
  const type = sp.type === "discoverer" ? "discoverer" : "creator";
  return (
    <>
      <p className="text-soft">Dernière étape : présente-toi.</p>
      <ErrorNote message={sp.erreur} />
      <ProfileForm back={`/bienvenue?type=${type}`} initial={{ accountType: type }} submitLabel="C'est parti" />
    </>
  );
}
