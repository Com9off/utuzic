import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { moderateReport } from "@/app/actions";
import { BackLink, Loading, PageTitle, secondaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getOpenReports, getViewer } from "@/lib/data";
import { reasonLabel } from "@/lib/moderation";
import { shortDate } from "@/lib/money";

export const metadata: Metadata = { title: "Modération" };

export default function ModerationPage() {
  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/profil">Mon profil</BackLink>
      <PageTitle sub="Les signalements des membres, du plus récent au plus ancien. Objectif : une réponse sous 24 h.">Modération</PageTitle>
      <Suspense fallback={<Loading />}>
        <Reports />
      </Suspense>
    </div>
  );
}

async function Reports() {
  if (!isDemo) {
    const viewer = await getViewer();
    if (!viewer?.profile?.isAdmin) notFound();
  }
  const reports = await getOpenReports();
  if (reports.length === 0) return <p className="text-sm text-soft">Aucun signalement en attente. 🎉</p>;
  return (
    <>
      {isDemo && <p className="text-xs text-mute">Démo : deux signalements d&apos;exemple, les boutons ne font rien.</p>}
      <ul className="flex flex-col gap-3">
        {reports.map((r) => (
          <li key={r.id} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface/85 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-blood/20 px-2.5 py-1 text-xs font-semibold text-ink">{reasonLabel(r.reason)}</span>
              <span className="text-xs text-mute">{shortDate(r.createdAt)}</span>
            </div>
            {r.targetHref ? (
              <Link href={r.targetHref} className="font-semibold text-neon">{r.targetLabel}</Link>
            ) : (
              <p className="font-semibold">{r.targetLabel}</p>
            )}
            {r.details && <p className="text-sm text-soft">« {r.details} »</p>}
            <p className="text-xs text-mute">Signalé par {r.reporterName}</p>
            <form action={moderateReport} className="grid grid-cols-2 gap-2">
              <input type="hidden" name="report_id" value={r.id} />
              <button type="submit" name="action" value="dismiss" disabled={isDemo} className={secondaryButton}>Rien à redire</button>
              <button type="submit" name="action" value="hide" disabled={isDemo || r.targetType === "profile"}
                className="min-h-11 rounded-2xl bg-blood px-3 font-semibold text-white disabled:opacity-50">
                {r.targetType === "comment" ? "Supprimer" : "Masquer"}
              </button>
            </form>
            {r.targetType === "profile" && (
              <p className="text-[11px] text-mute">Pour suspendre un compte : Supabase › Authentication › Users › Ban user.</p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
