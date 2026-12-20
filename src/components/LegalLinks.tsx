import Link from "next/link";

/** Liens vers les pages légales, en pied de page. */
export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Informations légales" className={`flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-mute ${className}`}>
      <Link href="/cgu" className="underline-offset-4 hover:underline">CGU</Link>
      <Link href="/mentions-legales" className="underline-offset-4 hover:underline">Mentions légales</Link>
      <Link href="/confidentialite" className="underline-offset-4 hover:underline">Confidentialité</Link>
    </nav>
  );
}
