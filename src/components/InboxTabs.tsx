import Link from "next/link";

const TABS = [
  { href: "/messages", label: "Messages" },
  { href: "/notifications", label: "Notifications" },
  { href: "/profil/reservations", label: "Réservations" },
];

/** Onglet Messages : messages, notifications et réservations au même endroit, comme sur Instagram. */
export function InboxTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Boîte de réception" className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-surface/85 p-1">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={active === t.href ? "page" : undefined}
          className={`flex min-h-10 items-center justify-center rounded-xl text-[13px] font-semibold ${active === t.href ? "bg-purple text-white" : "text-soft"}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
