"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/accueil", label: "Accueil", icon: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />, also: [] as string[] },
  { href: "/decouvrir", label: "Découvrir", icon: <><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></>, also: ["/recherche", "/en-feu", "/mieux-notes", "/instrus", "/c/", "/reserver"] },
  { href: "/publier", label: "REC", icon: null, also: [] },
  { href: "/messages", label: "Messages", icon: <path d="M4 5h16v11H9l-5 4z" />, also: ["/notifications", "/profil/reservations"] },
  { href: "/profil", label: "Profil", icon: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>, also: [] },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigation principale"
      className={`fixed inset-x-0 bottom-0 z-20 border-t ${pathname === "/accueil" ? "theme-dark border-white/10 bg-black" : "border-line bg-night/90 backdrop-blur"}`}
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map((item) => {
          const inbox = pathname === "/notifications" || pathname.startsWith("/profil/reservations");
          const active =
            (item.href === "/profil" && inbox) ? false :
            pathname === item.href || pathname.startsWith(item.href + "/") || item.also.some((a) => pathname === a || pathname.startsWith(a.endsWith("/") ? a : a + "/"));
          if (!item.icon) {
            return (
              <li key={item.href} className="flex items-center justify-center">
                <Link
                  href={item.href}
                  aria-label="Publier (REC)"
                  aria-current={active ? "page" : undefined}
                  className="flex size-13 items-center justify-center rounded-full border-2 border-ink/80 bg-night"
                >
                  <span aria-hidden="true" className="rec-dot size-6 rounded-full bg-rec" />
                </Link>
              </li>
            );
          }
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] ${active ? "text-neon" : "text-mute"}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {item.icon}
                </svg>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
