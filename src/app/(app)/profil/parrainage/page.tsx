import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { InviteShare } from "@/components/InviteShare";
import { BackLink, Loading, PageTitle, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getSponsorStats, getViewer } from "@/lib/data";
import { SPONSOR_SEATS, TIERS, nextTier, type SponsorStats } from "@/lib/referral";

export const metadata: Metadata = { title: "Programme Parrains" };

/** Exemple de la démo : DLX Beats, parrain de la première vague. */
const DEMO_STATS: SponsorStats = { code: "DLX", verified: 64, pending: 11 };
const DEMO_RANKING = [
  { name: "Studio Sud Side", city: "Marseille", verified: 131 },
  { name: "Kayo Prod", city: "Brest", verified: 87 },
  { name: "DLX Beats", city: "Paris 19e", verified: 64, me: true },
  { name: "Œil Noir Films", city: "Lyon", verified: 52 },
  { name: "Mara Graph", city: "Rennes", verified: 23 },
];

export default function SponsorPage() {
  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/profil">Mon profil</BackLink>
      <PageTitle sub={`${SPONSOR_SEATS} pros, partout en France, qui font grandir UTUZIC et sont récompensés pour ça.`}>
        Programme Parrains
      </PageTitle>
      <Suspense fallback={<Loading />}>
        <Sponsor />
      </Suspense>
    </div>
  );
}

async function Sponsor() {
  if (isDemo) {
    return (
      <>
        <p className="text-xs text-mute">Démo : tu vois l&apos;espace Parrain de DLX Beats.</p>
        <Dashboard stats={DEMO_STATS} />
        <Ranking />
      </>
    );
  }

  const viewer = await getViewer();
  if (!viewer?.profile) {
    return <Link href="/connexion" className={primaryButton}>Se connecter</Link>;
  }
  const stats = await getSponsorStats();
  if (!stats) {
    return (
      <>
        <p className="text-sm leading-relaxed text-soft">
          Le programme est sur invitation : {SPONSOR_SEATS} places, réparties entre beatmakers, studios, clippeurs, ingés son et
          graphistes de toutes les régions. Voici ce que gagne un Parrain :
        </p>
        <TierList verified={0} />
      </>
    );
  }
  return <Dashboard stats={stats} />;
}

function Dashboard({ stats }: { stats: SponsorStats }) {
  const next = nextTier(stats.verified);
  const previousGoal = [...TIERS].reverse().find((t) => stats.verified >= t.goal)?.goal ?? 0;
  const progress = next ? ((stats.verified - previousGoal) / (next.goal - previousGoal)) * 100 : 100;

  return (
    <>
      <InviteShare code={stats.code} />

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/85 p-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="font-display text-4xl font-bold">{stats.verified}</p>
            <p className="text-[13px] text-soft">inscrits vérifiés</p>
          </div>
          <p className="text-right text-[13px] text-mute">
            {stats.pending} en attente
            <br />
            de vérification
          </p>
        </div>
        {next ? (
          <>
            <div className="h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={previousGoal}
              aria-valuemax={next.goal} aria-valuenow={stats.verified} aria-label="Progression vers le prochain palier">
              <div className="grad-blue h-full rounded-full" style={{ width: `${Math.max(progress, 3)}%` }} />
            </div>
            <p className="text-sm">
              Plus que <strong>{next.goal - stats.verified}</strong> pour débloquer : {next.reward}.
            </p>
          </>
        ) : (
          <p className="text-sm">Tous les paliers sont débloqués. Merci, Parrain.</p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-bold">Les paliers</h2>
        <TierList verified={stats.verified} />
      </section>

      <p className="text-xs leading-relaxed text-mute">
        Un inscrit compte une fois son e-mail confirmé et son profil complété. Un Parrain qui n&apos;a amené personne au bout de
        2 mois laisse sa place.
      </p>
    </>
  );
}

function TierList({ verified }: { verified: number }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {TIERS.map((t) => {
        const done = verified >= t.goal;
        return (
          <li key={t.goal}
            className={`flex gap-3 rounded-2xl border p-3.5 ${done ? "border-neon/60 bg-purple/15" : "border-line bg-surface/60"}`}>
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold ${
              done ? "grad-blue text-white" : "border border-line-strong text-soft"}`}>
              {t.goal >= 1000 ? "1k" : t.goal}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {t.reward}
                {done && <span className="ml-2 text-xs font-normal text-neon">Débloqué</span>}
              </p>
              <p className="text-[13px] text-soft">{t.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Ranking() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-lg font-bold">Classement de la semaine</h2>
      <ol className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface/60">
        {DEMO_RANKING.map((r, i) => (
          <li key={r.name} className={`flex items-center gap-3 px-4 py-3 ${r.me ? "bg-purple/15" : ""}`}>
            <span className="w-5 font-mono text-sm text-mute">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{r.name}{r.me && " (toi)"}</span>
              <span className="block text-xs text-mute">{r.city}</span>
            </span>
            <span className="text-sm font-semibold">{r.verified}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
