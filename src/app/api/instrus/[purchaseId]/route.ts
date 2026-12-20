import { NextResponse, type NextRequest } from "next/server";
import { isDemo } from "@/lib/config";
import { createSupabaseAdmin, createSupabaseServer } from "@/lib/supabase/server";

/** Téléchargement du fichier complet d'une instru achetée (lien signé valable 2 minutes). */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/instrus/[purchaseId]">) {
  if (isDemo) return NextResponse.json({ error: "mode démo" }, { status: 404 });
  const { purchaseId } = await ctx.params;
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/connexion", request.url));
  const admin = createSupabaseAdmin();
  const { data: p } = await admin
    .from("beat_purchases")
    .select("buyer_id, status, beat:beats(file_path, title)")
    .eq("id", purchaseId)
    .maybeSingle();
  const beat = p?.beat as unknown as { file_path: string; title: string } | undefined;
  if (!p || !beat || p.buyer_id !== user.id || p.status !== "paid") {
    return NextResponse.json({ error: "introuvable" }, { status: 404 });
  }
  const { data } = await admin.storage.from("beats").createSignedUrl(beat.file_path, 120, { download: `${beat.title}` });
  if (!data) return NextResponse.json({ error: "fichier indisponible" }, { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
