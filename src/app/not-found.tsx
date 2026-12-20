import Link from "next/link";
import { Logo } from "@/components/Logo";
import { primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col items-start gap-5 px-6 pt-20">
      <Logo />
      <h1 className="font-display text-3xl font-bold">Page introuvable</h1>
      <p className="text-soft">Ce profil ou cette page n&apos;existe pas, ou plus.</p>
      <Link href="/decouvrir" className={primaryButton}>Retour à la découverte</Link>
    </main>
  );
}
