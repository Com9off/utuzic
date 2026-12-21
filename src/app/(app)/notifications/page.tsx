import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { InboxTabs } from "@/components/InboxTabs";
import { TimeAgo } from "@/components/TimeAgo";
import { Loading, PageTitle, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getNotifications, getViewer } from "@/lib/data";
import type { Notification } from "@/lib/types";

export const metadata: Metadata = { title: "Notifications" };

const ICON: Record<Notification["kind"], string> = { follow: "👤", like: "❤️", comment: "💬", credit: "🏷️", booking: "📅" };

export default function NotificationsPage() {
  return (
    <div className="flex flex-col gap-3">
      <PageTitle>Notifications</PageTitle>
      <InboxTabs active="/notifications" />
      <Suspense fallback={<Loading />}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  const viewer = await getViewer();
  if (!isDemo && !viewer) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-soft">Connecte-toi pour voir qui aime tes prises.</p>
        <Link href="/connexion" className={primaryButton}>Se connecter</Link>
      </div>
    );
  }
  const items = await getNotifications(viewer?.id ?? null);
  if (items.length === 0) {
    return <p className="text-sm text-soft">Rien pour l&apos;instant. Publie une prise : les j&apos;aime, commentaires et abonnés arriveront ici.</p>;
  }
  return (
    <>
      {isDemo && <p className="text-xs text-mute">Démo : comme si tu étais Tiago.</p>}
      <ul className="flex flex-col gap-2">
        {items.map((n) => (
          <li key={n.id}>
            <Link href={n.href} className="flex items-start gap-3 rounded-2xl border border-line bg-surface/85 p-3">
              <span className="relative shrink-0">
                <Avatar name={n.who.name} url={n.who.avatarUrl ?? null} size={42} />
                <span aria-hidden="true" className="absolute -bottom-1 -right-1 text-sm">{ICON[n.kind]}</span>
              </span>
              <span className="min-w-0 flex-1 text-sm leading-snug">
                <span className="font-semibold">{n.who.name}</span> <span className="text-soft">{n.text}</span>
                <span className="mt-0.5 block text-[11px] text-mute"><TimeAgo iso={n.at} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
