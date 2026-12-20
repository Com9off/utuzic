import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sendMessage } from "@/app/actions";
import { BackLink, Loading, inputClass } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getConversation, getViewer } from "@/lib/data";

export default function ConversationPage(props: PageProps<"/messages/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Conversation params={props.params} />
    </Suspense>
  );
}

async function Conversation({ params }: { params: PageProps<"/messages/[id]">["params"] }) {
  const { id } = await params;
  const viewer = await getViewer();
  const conv = await getConversation(id, viewer?.id ?? null);
  if (!conv) notFound();
  return (
    <div className="flex flex-col gap-4">
      <title>{`${conv.summary.otherName} · Messages`}</title>
      <BackLink href="/messages">Messages</BackLink>
      <h1 className="font-display text-xl font-bold">
        <Link href={`/c/${conv.summary.otherHandle}`}>{conv.summary.otherName}</Link>
      </h1>
      <ol className="flex flex-col gap-2">
        {conv.messages.map((m) => (
          <li
            key={m.id}
            className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug ${
              m.mine ? "grad-blue self-end text-white" : "self-start border border-line bg-surface"
            }`}
          >
            {m.body}
          </li>
        ))}
      </ol>
      {isDemo ? (
        <p className="text-xs text-mute">En mode démo, l&apos;envoi de messages est désactivé.</p>
      ) : (
        <form action={sendMessage} className="sticky bottom-20 flex gap-2 bg-night/90 py-2">
          <input type="hidden" name="conversation_id" value={id} />
          <label htmlFor="body" className="sr-only">Ton message</label>
          <input id="body" name="body" required maxLength={2000} placeholder="Écris ton message" className={inputClass} autoComplete="off" />
          <button type="submit" className="grad-blue rounded-2xl px-4 font-semibold text-white">Envoyer</button>
        </form>
      )}
    </div>
  );
}
