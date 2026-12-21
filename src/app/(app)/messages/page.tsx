import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/Avatar";
import { InboxTabs } from "@/components/InboxTabs";
import { Loading, PageTitle, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getConversations, getViewer } from "@/lib/data";
import { shortDate } from "@/lib/money";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <div className="flex flex-col gap-3">
      <PageTitle>Messages</PageTitle>
      <InboxTabs active="/messages" />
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
        <p className="text-sm text-soft">Connecte-toi pour écrire aux créateurs.</p>
        <Link href="/connexion" className={primaryButton}>Se connecter</Link>
      </div>
    );
  }
  const conversations = await getConversations(viewer?.id ?? null);
  if (conversations.length === 0) {
    return <p className="text-sm text-soft">Aucune conversation. Ouvre un profil et appuie sur « Contacter ».</p>;
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {conversations.map((c) => (
        <li key={c.id}>
          <Link href={`/messages/${c.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-3">
            <Avatar name={c.otherName} size={44} />
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2">
                <span className="font-semibold">{c.otherName}</span>
                <span className="text-xs text-mute">{shortDate(c.lastAt)}</span>
              </span>
              <span className="line-clamp-2 block text-[13px] text-soft">{c.lastMessage}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
