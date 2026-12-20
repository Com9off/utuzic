import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { addBeat, addService, deleteBeat, deleteService, deleteWork } from "@/app/actions";
import { ProfileForm } from "@/components/ProfileForm";
import { BackLink, ErrorNote, Loading, inputClass, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getBeats, getCreator, getViewer } from "@/lib/data";
import { euros } from "@/lib/money";

export const metadata: Metadata = { title: "Modifier mon profil" };

export default function EditPage(props: PageProps<"/profil/modifier">) {
  return (
    <Suspense fallback={<Loading />}>
      <Edit searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Edit({ searchParams }: { searchParams: PageProps<"/profil/modifier">["searchParams"] }) {
  if (isDemo) redirect("/profil");
  const [viewer, sp] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) redirect("/connexion");
  if (!viewer.profile) redirect("/bienvenue");
  const p = viewer.profile;
  const creator = p.accountType === "creator" ? await getCreator(p.handle) : null;
  const beats = creator && creator.category === "beatmaker" ? await getBeats({ creatorId: creator.id }) : [];

  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/profil">Mon profil</BackLink>
      <h1 className="font-display text-2xl font-bold">Modifier mon profil</h1>
      <ErrorNote message={sp.erreur} />
      <ProfileForm back="/profil/modifier" initial={p} submitLabel="Enregistrer" />

      {creator && (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-lg font-bold">Mes services</h2>
            {creator.services.map((s) => (
              <form key={s.id} action={deleteService} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-3.5">
                <input type="hidden" name="id" value={s.id} />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="text-soft">{euros(s.priceCents)} {s.unit} {s.remoteOk && "· à distance"}</span>
                </span>
                <button type="submit" className="min-h-10 rounded-xl border border-line-strong px-3 text-[13px]">Retirer</button>
              </form>
            ))}
            <form action={addService} className="flex flex-col gap-2.5 rounded-2xl border border-dashed border-line-strong p-4">
              <p className="text-sm font-semibold">Ajouter un service</p>
              <label className="text-xs text-soft" htmlFor="title">Nom du service</label>
              <input id="title" name="title" required placeholder="ex. Mix d'un titre" className={inputClass} />
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-soft" htmlFor="price">Prix en €</label>
                  <input id="price" name="price" inputMode="decimal" required placeholder="90" className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-soft" htmlFor="unit">Unité (facultatif)</label>
                  <input id="unit" name="unit" placeholder="par titre, l'heure…" className={inputClass} />
                </div>
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="remote_ok" className="size-5 accent-purple" /> Possible à distance
              </label>
              <button type="submit" className={primaryButton}>Ajouter</button>
            </form>
          </section>

          {creator.category === "beatmaker" && (
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-lg font-bold">Ma boutique d&apos;instrus</h2>
              {beats.map((b) => (
                <form key={b.id} action={deleteBeat} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-3.5">
                  <input type="hidden" name="id" value={b.id} />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold">{b.title}{b.exclusiveSold && " · exclu vendue"}</span>
                    <span className="text-soft">Location {euros(b.leaseCents)} · exclusif {euros(b.exclusiveCents)}</span>
                  </span>
                  <button type="submit" className="min-h-10 rounded-xl border border-line-strong px-3 text-[13px]">Retirer</button>
                </form>
              ))}
              <form action={addBeat} className="flex flex-col gap-2.5 rounded-2xl border border-dashed border-line-strong p-4">
                <p className="text-sm font-semibold">Mettre une instru en vente</p>
                <label className="flex flex-col gap-1.5 text-xs text-soft">Titre<input name="title" required className={inputClass} /></label>
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex flex-col gap-1.5 text-xs text-soft">Genre<input name="genre" placeholder="Drill" className={inputClass} /></label>
                  <label className="flex flex-col gap-1.5 text-xs text-soft">BPM<input name="bpm" inputMode="numeric" placeholder="140" className={inputClass} /></label>
                  <label className="flex flex-col gap-1.5 text-xs text-soft">Tonalité<input name="musical_key" placeholder="Fa mineur" className={inputClass} /></label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1.5 text-xs text-soft">Location (€)<input name="lease" inputMode="decimal" required placeholder="30" className={inputClass} /></label>
                  <label className="flex flex-col gap-1.5 text-xs text-soft">Exclusif (€)<input name="exclusive" inputMode="decimal" required placeholder="180" className={inputClass} /></label>
                </div>
                <label className="flex flex-col gap-1.5 text-xs text-soft">
                  Extrait public (MP3 avec ton tag vocal)
                  <input name="preview" type="file" required accept="audio/*" className="text-sm" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs text-soft">
                  Fichier complet livré après achat (WAV, MP3 ou ZIP des pistes)
                  <input name="full" type="file" required className="text-sm" />
                </label>
                <button type="submit" className={primaryButton}>Mettre en vente</button>
              </form>
            </section>
          )}

          <section className="flex flex-col gap-3">
            <h2 className="font-display text-lg font-bold">Mes publications</h2>
            {creator.works.map((w) => (
              <form key={w.id} action={deleteWork} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/85 p-3.5">
                <input type="hidden" name="id" value={w.id} />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {w.title} <span className="text-mute">· {w.kind === "audio" ? "son" : w.kind === "video" ? "vidéo" : "image"}</span>
                </span>
                <button type="submit" className="min-h-10 rounded-xl border border-line-strong px-3 text-[13px]">Retirer</button>
              </form>
            ))}
            <Link href="/publier" className={primaryButton}>
              <span aria-hidden="true" className="rec-dot mr-2 size-2.5 rounded-full bg-rec" /> Publier (son, vidéo, freestyle)
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
