import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signInWithEmail } from "@/app/actions";
import { LegalLinks } from "@/components/LegalLinks";
import { Logo } from "@/components/Logo";
import { ErrorNote, inputClass, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage(props: PageProps<"/connexion">) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-6 px-6 pt-16">
      <Logo size="md" />
      <h1 className="font-display text-3xl font-bold">Connexion</h1>
      {isDemo ? (
        <>
          <p className="text-soft">Le site tourne en mode démo : les comptes ne sont pas encore activés.</p>
          <Link href="/decouvrir" className={primaryButton}>Explorer la démo</Link>
        </>
      ) : (
        <Suspense>
          <LoginForm searchParams={props.searchParams} />
        </Suspense>
      )}
      <LegalLinks className="mt-auto pb-6" />
    </main>
  );
}

async function LoginForm({ searchParams }: { searchParams: PageProps<"/connexion">["searchParams"] }) {
  const sp = await searchParams;
  if (sp.envoye === "1") {
    return (
      <p className="rounded-2xl border border-purple bg-purple/15 p-4 leading-relaxed">
        C&apos;est envoyé. Ouvre l&apos;e-mail de UTUZIC et appuie sur le lien pour te connecter.
      </p>
    );
  }
  const type = typeof sp.type === "string" ? sp.type : "";
  return (
    <form action={signInWithEmail} className="flex flex-col gap-4">
      <p className="text-soft">Pas de mot de passe : on t&apos;envoie un lien de connexion par e-mail.</p>
      <ErrorNote message={sp.erreur} />
      <input type="hidden" name="type" value={type} />
      <label className="flex flex-col gap-1.5 text-xs text-soft">
        Ton adresse e-mail
        <input type="email" name="email" required autoComplete="email" className={inputClass} />
      </label>
      <button type="submit" className={primaryButton}>Recevoir mon lien</button>
      <p className="text-xs leading-relaxed text-mute">
        En continuant, tu acceptes les <Link href="/cgu" className="underline underline-offset-2">conditions d&apos;utilisation</Link> et
        la <Link href="/confidentialite" className="underline underline-offset-2">politique de confidentialité</Link>.
      </p>
    </form>
  );
}
