import Link from "next/link";
import type { ReactNode } from "react";

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">{children}</h1>
      {sub && <p className="mt-1 text-[13px] text-soft">{sub}</p>}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center text-sm text-soft">
      ← {children}
    </Link>
  );
}

export function ErrorNote({ message }: { message?: string | string[] }) {
  if (!message || Array.isArray(message)) return null;
  return (
    <p role="alert" className="rounded-2xl border border-blood bg-blood/15 px-4 py-3 text-sm">
      {message}
    </p>
  );
}

export function Loading() {
  return <p className="px-5 py-10 text-center text-sm text-mute">Chargement…</p>;
}

export const inputClass =
  "w-full rounded-2xl border border-line-strong bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-mute";

export const primaryButton =
  "grad-blue inline-flex min-h-12 items-center justify-center rounded-2xl px-5 font-bold text-white disabled:opacity-60";

export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-2xl border border-line-strong px-4 font-semibold text-ink";
