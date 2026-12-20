import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BeatRow } from "@/components/BeatRow";
import { BackLink, Loading, PageTitle } from "@/components/ui";
import { getBeats } from "@/lib/data";

export const metadata: Metadata = { title: "Boutique d'instrus" };

const GENRES = ["Drill", "Trap", "Boom bap", "R&B", "Afro"];

export default function BeatsPage(props: PageProps<"/instrus">) {
  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/decouvrir">Découvrir</BackLink>
      <PageTitle sub="Écoute les extraits, prends l'instru en location ou en exclusif, et télécharge-la tout de suite.">
        Boutique d&apos;instrus
      </PageTitle>
      <Suspense fallback={<Loading />}>
        <List searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function List({ searchParams }: { searchParams: PageProps<"/instrus">["searchParams"] }) {
  const sp = await searchParams;
  const genre = typeof sp.genre === "string" && GENRES.includes(sp.genre) ? sp.genre : undefined;
  const beats = await getBeats({ genre });
  const chips = [{ key: "", label: "Tous" }, ...GENRES.map((g) => ({ key: g, label: g }))];
  return (
    <>
      <nav aria-label="Genres" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
        {chips.map((c) => {
          const active = (genre ?? "") === c.key;
          return (
            <Link
              key={c.label}
              href={c.key ? `/instrus?genre=${encodeURIComponent(c.key)}` : "/instrus"}
              aria-current={active ? "true" : undefined}
              className={`flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold ${
                active ? "border-purple bg-purple text-white" : "border-line-strong bg-surface text-ink"
              }`}
            >
              {c.label}
            </Link>
          );
        })}
      </nav>
      {beats.length === 0 && <p className="text-sm text-soft">Aucune instru dans ce style pour l&apos;instant.</p>}
      <div className="flex flex-col gap-3">
        {beats.map((b) => (
          <BeatRow key={b.id} beat={b} />
        ))}
      </div>
    </>
  );
}
