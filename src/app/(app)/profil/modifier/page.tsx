import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { addService, deleteService, deleteWork } from "@/app/actions";
import { ProfileForm } from "@/components/ProfileForm";
import { BackLink, ErrorNote, Loading, inputClass, primaryButton } from "@/components/ui";
import { isDemo } from "@/lib/config";
import { getCreator, getViewer } from "@/lib/data";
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
