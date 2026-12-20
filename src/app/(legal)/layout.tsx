import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LegalLinks } from "@/components/LegalLinks";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-2xl flex-col gap-6 px-5 pb-16 pt-10">
      <Link href="/" aria-label="Accueil UTUZIC" className="self-start"><Logo size="sm" /></Link>
      <p className="rounded-2xl border border-rec/50 bg-rec/10 p-4 text-sm leading-relaxed">
        <strong>Brouillon.</strong> Ce texte sera complété avec les informations de la société dès son immatriculation,
        puis relu avant l&apos;ouverture publique. Les mentions entre crochets restent à remplir.
      </p>
      <article className="legal flex flex-col gap-4 text-[15px] leading-relaxed text-soft">{children}</article>
      <LegalLinks className="mt-6 border-t border-line pt-6" />
    </main>
  );
}
