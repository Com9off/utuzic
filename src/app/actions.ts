"use server";

import { asStyle } from "@/lib/styles";
import { asDemoRole, DEMO_ROLE_COOKIE } from "@/lib/demo-role";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemo, isStripeConfigured, siteUrl } from "@/lib/config";
import { getBeat, getFeeRate, getService } from "@/lib/data";
import { feeFor, feeLabel, parisLocalToDate } from "@/lib/money";
import { REFERRAL_COOKIE, cleanCode } from "@/lib/referral";
import { REPORT_REASONS, type ReportTarget } from "@/lib/moderation";
import { stripe } from "@/lib/stripe";
import { createSupabaseAdmin, createSupabaseServer } from "@/lib/supabase/server";
import { CATEGORIES, CREDIT_ROLES, isHourly } from "@/lib/types";

function str(form: FormData, key: string, max = 600) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

function fail(path: string, message: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}erreur=${encodeURIComponent(message)}`);
}

async function requireUser() {
  if (isDemo) redirect("/connexion");
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  return { supabase, user };
}

async function requireProfile() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!profile) redirect("/bienvenue");
  return { supabase, user, profile };
}

/* ---------- Connexion ---------- */

export async function signInWithEmail(form: FormData) {
  if (isDemo) redirect("/connexion");
  const email = str(form, "email", 200);
  const type = str(form, "type", 20);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail("/connexion", "Adresse e-mail invalide.");
  const supabase = await createSupabaseServer();
  const next = type === "creator" || type === "discoverer" ? `/bienvenue?type=${type}` : "/accueil";
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) fail("/connexion", "Impossible d'envoyer le lien. Réessaie dans un instant.");
  redirect("/connexion?envoye=1");
}

export async function signOut() {
  if (!isDemo) {
    const supabase = await createSupabaseServer();
    await supabase.auth.signOut();
  }
  redirect("/");
}

/* ---------- Profil ---------- */

export async function saveProfile(form: FormData) {
  const { supabase, user } = await requireUser();
  const back = str(form, "back", 100) || "/profil/modifier";
  const accountType = str(form, "account_type", 20);
  const handle = str(form, "handle", 40).toLowerCase();
  const displayName = str(form, "display_name", 60);
  const category = str(form, "category", 20);
  if (accountType !== "creator" && accountType !== "discoverer") fail(back, "Choisis un type de compte.");
  if (!/^[a-z0-9-]{2,40}$/.test(handle)) fail(back, "Ton identifiant : lettres minuscules, chiffres et tirets, 2 caractères minimum.");
  if (!displayName) fail(back, "Indique ton nom ou ton nom de scène.");
  if (accountType === "creator" && !CATEGORIES.some((c) => c.key === category)) fail(back, "Choisis ta catégorie.");

  const values = {
    handle,
    display_name: displayName,
    account_type: accountType,
    category: accountType === "creator" ? category : null,
    city: str(form, "city", 80),
    bio: str(form, "bio", 600),
    remote: form.get("remote") === "on",
  };
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  const { error } = existing
    ? await supabase.from("profiles").update(values).eq("id", user.id)
    : await supabase.from("profiles").insert({ id: user.id, ...values, referred_by: await sponsorFromCookie(user.id) });
  if (error) fail(back, error.code === "23505" ? "Cet identifiant est déjà pris." : "Enregistrement impossible.");

  // Photos : déjà recadrées et allégées par le téléphone (JPEG). Une nouvelle adresse à chaque envoi
  // pour que l'ancienne photo ne reste pas en cache.
  const photos: Record<string, string> = {};
  for (const [field, column] of [["avatar", "avatar_url"], ["cover", "cover_url"]] as const) {
    const file = form.get(field);
    if (!(file instanceof File) || file.size === 0) continue;
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) fail(back, "Photo trop lourde ou dans un format non pris en charge.");
    const path = `${user.id}/profil/${field}-${crypto.randomUUID()}.jpg`;
    const up = await supabase.storage.from("works").upload(path, file, { contentType: "image/jpeg" });
    if (up.error) fail(back, "L'envoi de la photo a échoué.");
    photos[column] = supabase.storage.from("works").getPublicUrl(path).data.publicUrl;
  }
  if (Object.keys(photos).length > 0) await supabase.from("profiles").update(photos).eq("id", user.id);

  const siret = str(form, "siret", 20).replace(/\s/g, "");
  if (siret && accountType === "creator") {
    if (!/^[0-9]{14}$/.test(siret)) fail(back, "Le SIRET compte 14 chiffres.");
    // Une seule demande par compte ; elle est validée à la main après vérification.
    await supabase.from("pro_requests").insert({ profile_id: user.id, siret });
  }
  revalidatePath("/", "layout");
  redirect("/profil");
}

/** Parrain venu d'un lien d'invitation (cookie posé par le proxy). */
async function sponsorFromCookie(userId: string): Promise<string | null> {
  const code = cleanCode((await cookies()).get(REFERRAL_COOKIE)?.value);
  if (!code) return null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("sponsors").select("profile_id").eq("code", code).maybeSingle();
  return data && data.profile_id !== userId ? data.profile_id : null;
}

/* ---------- Suivre / badges ---------- */

export async function toggleFollow(creatorId: string): Promise<{ following: boolean; followersAtFollow?: number }> {
  const { supabase, user } = await requireProfile();
  if (creatorId === user.id) return { following: false };
  const { data: existing } = await supabase
    .from("follows")
    .select("creator_id")
    .eq("follower_id", user.id)
    .eq("creator_id", creatorId)
    .maybeSingle();
  if (existing) {
    await supabase.from("follows").delete().eq("follower_id", user.id).eq("creator_id", creatorId);
    revalidatePath("/", "layout");
    return { following: false };
  }
  const { data } = await supabase
    .from("follows")
    .insert({ follower_id: user.id, creator_id: creatorId })
    .select("followers_at_follow")
    .single();
  revalidatePath("/", "layout");
  return { following: true, followersAtFollow: data?.followers_at_follow };
}

/* ---------- Réactions ---------- */

export async function toggleLike(workId: string): Promise<{ liked: boolean }> {
  const { supabase, user } = await requireProfile();
  const { data: existing } = await supabase
    .from("likes")
    .select("work_id")
    .eq("work_id", workId)
    .eq("profile_id", user.id)
    .maybeSingle();
  if (existing) {
    await supabase.from("likes").delete().eq("work_id", workId).eq("profile_id", user.id);
    return { liked: false };
  }
  await supabase.from("likes").insert({ work_id: workId, profile_id: user.id });
  return { liked: true };
}

export async function toggleRepost(workId: string): Promise<{ reposted: boolean }> {
  const { supabase, user } = await requireProfile();
  const { data: work } = await supabase.from("works").select("creator_id").eq("id", workId).maybeSingle();
  if (!work || work.creator_id === user.id) return { reposted: false };
  const { data: existing } = await supabase
    .from("reposts")
    .select("work_id")
    .eq("work_id", workId)
    .eq("profile_id", user.id)
    .maybeSingle();
  if (existing) {
    await supabase.from("reposts").delete().eq("work_id", workId).eq("profile_id", user.id);
  } else {
    await supabase.from("reposts").insert({ work_id: workId, profile_id: user.id });
  }
  revalidatePath("/", "layout");
  return { reposted: !existing };
}

export async function addComment(workId: string, body: string) {
  const { supabase, profile } = await requireProfile();
  const text = body.trim().slice(0, 500);
  if (!text) return null;
  const { data } = await supabase
    .from("comments")
    .insert({ work_id: workId, author_id: profile.id, body: text })
    .select("id, created_at")
    .single();
  if (!data) return null;
  return { id: data.id, body: text, createdAt: data.created_at, authorHandle: profile.handle, authorName: profile.display_name };
}

/* ---------- Services et portfolio ---------- */

export async function addService(form: FormData) {
  const { supabase, user, profile } = await requireProfile();
  if (profile.account_type !== "creator") fail("/profil", "Réservé aux comptes créateurs.");
  const title = str(form, "title", 80);
  const price = Number(str(form, "price", 10).replace(",", "."));
  if (title.length < 2) fail("/profil/modifier", "Donne un nom à ton service.");
  if (!Number.isFinite(price) || price < 5 || price > 20000) fail("/profil/modifier", "Prix entre 5 € et 20 000 €.");
  await supabase.from("services").insert({
    creator_id: user.id,
    title,
    price_cents: Math.round(price * 100),
    unit: str(form, "unit", 40) || null,
    remote_ok: form.get("remote_ok") === "on",
  });
  revalidatePath("/", "layout");
  redirect("/profil/modifier");
}

export async function deleteService(form: FormData) {
  const { supabase, user } = await requireProfile();
  await supabase.from("services").delete().eq("id", str(form, "id", 60)).eq("creator_id", user.id);
  revalidatePath("/", "layout");
  redirect("/profil/modifier");
}

const ALLOWED_TYPES: Record<string, "audio" | "video" | "image"> = {
  "audio/mpeg": "audio", "audio/mp3": "audio", "audio/wav": "audio", "audio/x-wav": "audio", "audio/aac": "audio", "audio/mp4": "audio",
  "video/mp4": "video", "video/quicktime": "video", "video/webm": "video",
  "image/jpeg": "image", "image/png": "image", "image/webp": "image",
};

/** Publier un son, une vidéo (freestyle filmé avec REC) ou une image, en créditant les collaborateurs. */
export async function publishPost(form: FormData) {
  const { supabase, user, profile } = await requireProfile();
  if (profile.account_type !== "creator") fail("/publier", "La publication est réservée aux comptes créateurs.");
  const title = str(form, "title", 80);
  const file = form.getAll("file").find((f): f is File => f instanceof File && f.size > 0);
  if (!title) fail("/publier", "Donne un titre à ta publication.");
  if (!file) fail("/publier", "Filme avec REC ou choisis un fichier.");
  const kind = ALLOWED_TYPES[file.type];
  if (!kind) fail("/publier", "Formats acceptés : MP3, WAV, AAC, MP4, MOV, WEBM, JPG, PNG, WEBP.");
  if (file.size > 50 * 1024 * 1024) fail("/publier", "Fichier trop lourd (50 Mo maximum).");

  // Crédits : rôle + identifiant du créateur tagué
  const roles = form.getAll("credit_role").map(String);
  const handles = form.getAll("credit_handle").map((h) => String(h).trim().replace(/^@/, "").toLowerCase());
  const wanted = handles
    .map((handle, i) => ({ handle, role: roles[i] }))
    .filter((c) => c.handle && CREDIT_ROLES.some((r) => r.key === c.role))
    .slice(0, 8);
  let credits: { profile_id: string; role: string }[] = [];
  if (wanted.length > 0) {
    const { data: found } = await supabase
      .from("profiles")
      .select("id, handle")
      .in("handle", [...new Set(wanted.map((c) => c.handle))])
      .eq("account_type", "creator");
    const byHandle = new Map((found ?? []).map((p) => [p.handle, p.id]));
    const missing = wanted.filter((c) => !byHandle.has(c.handle)).map((c) => "@" + c.handle);
    if (missing.length) fail("/publier", `Créateur introuvable : ${missing.join(", ")}. Vérifie l'identifiant.`);
    credits = wanted
      .map((c) => ({ profile_id: byHandle.get(c.handle)!, role: c.role }))
      .filter((c) => c.profile_id !== user.id);
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("works").upload(path, file, { contentType: file.type });
  if (error) fail("/publier", "L'envoi du fichier a échoué.");
  const { data: pub } = supabase.storage.from("works").getPublicUrl(path);
  const { data: work, error: insertError } = await supabase
    .from("works")
    .insert({
      creator_id: user.id, kind, title,
      genre: asStyle(form.get("genre")),
      caption: str(form, "caption", 500) || null,
      file_url: pub.publicUrl,
    })
    .select("id")
    .single();
  if (insertError || !work) fail("/publier", "La publication n'a pas pu être enregistrée.");
  if (credits.length) {
    const unique = [...new Map(credits.map((c) => [`${c.profile_id}-${c.role}`, c])).values()];
    await supabase.from("credits").insert(unique.map((c) => ({ ...c, work_id: work.id })));
  }
  revalidatePath("/", "layout");
  redirect(`/c/${profile.handle}`);
}

export async function deleteWork(form: FormData) {
  const { supabase, user } = await requireProfile();
  await supabase.from("works").delete().eq("id", str(form, "id", 60)).eq("creator_id", user.id);
  revalidatePath("/", "layout");
  redirect("/profil/modifier");
}

/* ---------- Messagerie ---------- */

export async function startConversation(form: FormData) {
  if (isDemo) redirect("/messages");
  const { supabase, user } = await requireProfile();
  const otherId = str(form, "other_id", 60);
  if (!otherId || otherId === user.id) redirect("/messages");
  const [a, b] = [user.id, otherId].sort();
  const { data: existing } = await supabase.from("conversations").select("id").eq("user_a", a).eq("user_b", b).maybeSingle();
  if (existing) redirect(`/messages/${existing.id}`);
  const { data, error } = await supabase.from("conversations").insert({ user_a: a, user_b: b }).select("id").single();
  if (error || !data) redirect("/messages");
  redirect(`/messages/${data.id}`);
}

export async function sendMessage(form: FormData) {
  const { supabase, user } = await requireProfile();
  const conversationId = str(form, "conversation_id", 60);
  const body = str(form, "body", 2000);
  if (body) await supabase.from("messages").insert({ conversation_id: conversationId, sender_id: user.id, body });
  revalidatePath(`/messages/${conversationId}`);
  redirect(`/messages/${conversationId}`);
}

/* ---------- Réservations et paiement ---------- */

export async function createBooking(form: FormData) {
  const serviceId = str(form, "service_id", 60);
  const back = `/reserver/${serviceId}`;
  const scheduled = str(form, "scheduled_at", 30);
  const mode = str(form, "mode", 10) === "remote" ? "remote" : "onsite";
  const date = parisLocalToDate(scheduled);
  if (!scheduled || Number.isNaN(date.getTime()) || date.getTime() < Date.now()) fail(back, "Choisis une date à venir.");

  const found = await getService(serviceId);
  if (!found) fail("/recherche", "Ce service n'existe plus.");
  const { service, creator } = found;
  const hours = isHourly(service) ? Math.min(12, Math.max(1, Math.round(Number(str(form, "hours", 2)) || 1))) : 1;
  if (mode === "remote" && !service.remoteOk) fail(back, "Ce service se fait uniquement sur place.");

  if (isDemo) {
    const qs = new URLSearchParams({ demo: "1", service: service.id, date: date.toISOString(), mode, hours: String(hours) });
    redirect(`/reservation/confirmee?${qs}`);
  }

  const { user } = await requireProfile();
  if (creator.id === user.id) fail(back, "Tu ne peux pas réserver ton propre service.");
  if (isStripeConfigured && !creator.hasPayments) fail(back, "Ce créateur n'a pas encore activé les paiements. Écris-lui en attendant.");
  const price = service.priceCents * hours;
  const feeRate = await getFeeRate();
  const fee = feeFor(price, feeRate);
  const admin = createSupabaseAdmin();
  const { data: booking, error } = await admin
    .from("bookings")
    .insert({
      client_id: user.id,
      creator_id: creator.id,
      service_id: service.id,
      service_title: service.title,
      scheduled_at: date.toISOString(),
      mode,
      price_cents: price,
      fee_cents: fee,
      hours,
      note: str(form, "note", 1000) || null,
      status: isStripeConfigured ? "pending_payment" : "requested",
    })
    .select("id")
    .single();
  if (error || !booking) fail(back, "La réservation n'a pas pu être créée.");

  if (!isStripeConfigured) redirect(`/reservation/confirmee?id=${booking.id}`);

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    currency: "eur",
    line_items: [
      { quantity: 1, price_data: { currency: "eur", unit_amount: price, product_data: { name: `${service.title}${hours > 1 ? ` (${hours} h)` : ""} avec ${creator.displayName}` } } },
      { quantity: 1, price_data: { currency: "eur", unit_amount: fee, product_data: { name: `Frais de service UTUZIC (${feeLabel(feeRate)})` } } },
    ],
    payment_intent_data: { transfer_group: booking.id, metadata: { booking_id: booking.id } },
    metadata: { booking_id: booking.id },
    success_url: `${siteUrl}/reservation/confirmee?id=${booking.id}`,
    cancel_url: `${siteUrl}${back}`,
  });
  await admin.from("bookings").update({ stripe_checkout_id: session.id }).eq("id", booking.id);
  redirect(session.url!);
}

export async function updateBooking(form: FormData) {
  const { user } = await requireProfile();
  const id = str(form, "id", 60);
  const action = str(form, "action", 20);
  const admin = createSupabaseAdmin();
  const { data: b } = await admin.from("bookings").select("*").eq("id", id).maybeSingle();
  if (!b || b.creator_id !== user.id) fail("/profil/reservations", "Réservation introuvable.");

  if (action === "accept" && b.status === "requested") {
    await admin.from("bookings").update({ status: "accepted" }).eq("id", id);
  } else if (action === "decline" && (b.status === "requested" || b.status === "accepted")) {
    if (b.stripe_payment_intent && isStripeConfigured) {
      await stripe().refunds.create({ payment_intent: b.stripe_payment_intent });
    }
    await admin.from("bookings").update({ status: "declined" }).eq("id", id);
  } else if (action === "complete" && b.status === "accepted") {
    if (b.stripe_payment_intent && isStripeConfigured && !b.transferred) {
      const { data: creator } = await admin.from("profiles").select("stripe_account_id").eq("id", b.creator_id).single();
      const pi = await stripe().paymentIntents.retrieve(b.stripe_payment_intent);
      await stripe().transfers.create({
        amount: b.price_cents,
        currency: "eur",
        destination: creator!.stripe_account_id,
        transfer_group: b.id,
        source_transaction: typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id,
      });
      await admin.from("bookings").update({ status: "completed", transferred: true }).eq("id", id);
    } else {
      await admin.from("bookings").update({ status: "completed" }).eq("id", id);
    }
  }
  revalidatePath("/profil/reservations");
  redirect("/profil/reservations");
}

/** Ouvre (ou reprend) l'inscription Stripe du créateur pour recevoir ses paiements. */
export async function connectPayments() {
  const { user, profile } = await requireProfile();
  if (profile.account_type !== "creator") fail("/profil", "Réservé aux comptes créateurs.");
  if (!isStripeConfigured) fail("/profil", "Les paiements ne sont pas encore configurés sur ce site.");
  let accountId: string | null = profile.stripe_account_id;
  if (!accountId) {
    const account = await stripe().accounts.create({
      type: "express",
      country: "FR",
      email: user.email ?? undefined,
      capabilities: { transfers: { requested: true } },
      business_profile: { product_description: "Prestations musicales via UTUZIC" },
    });
    accountId = account.id;
    await createSupabaseAdmin().from("profiles").update({ stripe_account_id: accountId }).eq("id", user.id);
  }
  const link = await stripe().accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    refresh_url: `${siteUrl}/profil`,
    return_url: `${siteUrl}/profil?paiements=1`,
  });
  redirect(link.url);
}

/* ---------- Boutique d'instrus ---------- */

export async function buyBeat(form: FormData) {
  const beatId = str(form, "beat_id", 60);
  const license = str(form, "license", 20) === "exclusive" ? "exclusive" : "lease";
  const back = `/instrus/${beatId}`;
  const beat = await getBeat(beatId);
  if (!beat) fail("/instrus", "Cette instru n'existe plus.");
  if (license === "exclusive" && beat.exclusiveSold) fail(back, "L'exclusivité de cette instru est déjà vendue.");

  if (isDemo) {
    redirect(`/instrus/achat-confirme?${new URLSearchParams({ beat: beat.id, license })}`);
  }

  const { user } = await requireProfile();
  if (beat.creatorId === user.id) fail(back, "Tu ne peux pas acheter ta propre instru.");
  const price = license === "exclusive" ? beat.exclusiveCents : beat.leaseCents;
  const feeRate = await getFeeRate();
  const fee = feeFor(price, feeRate);
  const admin = createSupabaseAdmin();
  const { data: creator } = await admin.from("profiles").select("stripe_account_id").eq("id", beat.creatorId).single();
  if (isStripeConfigured && !creator?.stripe_account_id) fail(back, "Ce beatmaker n'a pas encore activé les paiements.");
  const { data: purchase, error } = await admin
    .from("beat_purchases")
    .insert({ beat_id: beat.id, buyer_id: user.id, license, price_cents: price, fee_cents: fee, status: isStripeConfigured ? "pending_payment" : "paid" })
    .select("id")
    .single();
  if (error || !purchase) fail(back, "L'achat n'a pas pu être créé.");

  if (!isStripeConfigured) {
    if (license === "exclusive") await admin.from("beats").update({ exclusive_sold: true }).eq("id", beat.id);
    redirect(`/instrus/achat-confirme?id=${purchase.id}`);
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    currency: "eur",
    line_items: [
      { quantity: 1, price_data: { currency: "eur", unit_amount: price, product_data: { name: `Instru « ${beat.title} » de ${beat.creatorName} (${license === "exclusive" ? "exclusive" : "location"})` } } },
      { quantity: 1, price_data: { currency: "eur", unit_amount: fee, product_data: { name: `Frais de service UTUZIC (${feeLabel(feeRate)})` } } },
    ],
    payment_intent_data: { transfer_group: purchase.id, metadata: { purchase_id: purchase.id } },
    metadata: { purchase_id: purchase.id },
    success_url: `${siteUrl}/instrus/achat-confirme?id=${purchase.id}`,
    cancel_url: `${siteUrl}${back}`,
  });
  await admin.from("beat_purchases").update({ stripe_checkout_id: session.id }).eq("id", purchase.id);
  redirect(session.url!);
}

/** Mettre une instru en vente : extrait public + fichier complet privé. */
export async function addBeat(form: FormData) {
  const { supabase, user, profile } = await requireProfile();
  const back = "/profil/modifier";
  if (profile.category !== "beatmaker") fail(back, "La boutique est réservée aux beatmakers.");
  const title = str(form, "title", 80);
  const lease = Number(str(form, "lease", 10).replace(",", "."));
  const exclusive = Number(str(form, "exclusive", 10).replace(",", "."));
  const bpm = Number(str(form, "bpm", 4));
  const preview = form.get("preview");
  const full = form.get("full");
  if (!title) fail(back, "Donne un titre à ton instru.");
  if (!(lease >= 5) || !(exclusive >= lease)) fail(back, "Prix : location 5 € minimum, exclusif au moins égal à la location.");
  if (!(preview instanceof File) || preview.size === 0 || !preview.type.startsWith("audio/")) fail(back, "Ajoute l'extrait audio (MP3).");
  if (!(full instanceof File) || full.size === 0) fail(back, "Ajoute le fichier complet (WAV, MP3 ou ZIP des pistes).");
  if (preview.size > 20 * 1024 * 1024 || full.size > 150 * 1024 * 1024) fail(back, "Fichiers trop lourds (extrait 20 Mo, complet 150 Mo).");

  const ext = (f: File) => f.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const previewPath = `${user.id}/beats/${crypto.randomUUID()}.${ext(preview)}`;
  const fullPath = `${user.id}/${crypto.randomUUID()}.${ext(full)}`;
  const up1 = await supabase.storage.from("works").upload(previewPath, preview, { contentType: preview.type });
  const up2 = await supabase.storage.from("beats").upload(fullPath, full, { contentType: full.type || "application/octet-stream" });
  if (up1.error || up2.error) fail(back, "L'envoi des fichiers a échoué.");
  await supabase.from("beats").insert({
    creator_id: user.id,
    title,
    genre: str(form, "genre", 40),
    bpm: Number.isFinite(bpm) && bpm >= 40 && bpm <= 220 ? Math.round(bpm) : null,
    musical_key: str(form, "musical_key", 30),
    preview_url: supabase.storage.from("works").getPublicUrl(previewPath).data.publicUrl,
    file_path: fullPath,
    lease_cents: Math.round(lease * 100),
    exclusive_cents: Math.round(exclusive * 100),
  });
  revalidatePath("/", "layout");
  redirect(back);
}

export async function deleteBeat(form: FormData) {
  const { supabase, user } = await requireProfile();
  await supabase.from("beats").delete().eq("id", str(form, "id", 60)).eq("creator_id", user.id);
  revalidatePath("/", "layout");
  redirect("/profil/modifier");
}

/* ---------- Signalements et modération ---------- */

export async function reportContent(target: ReportTarget, targetId: string, reason: string, details: string) {
  const { supabase, user } = await requireProfile();
  if (!["work", "profile", "comment"].includes(target) || !REPORT_REASONS.some((r) => r.key === reason)) return { ok: false };
  // Un seul signalement par personne et par contenu : un doublon est simplement ignoré.
  await supabase.from("reports").insert({
    reporter_id: user.id, target_type: target, target_id: targetId, reason, details: details.trim().slice(0, 500) || null,
  });
  return { ok: true };
}

async function requireAdmin() {
  const { profile } = await requireProfile();
  if (!profile.is_admin) redirect("/");
  return createSupabaseAdmin();
}

/** Admin : masquer la publication signalée (ou la remettre), puis classer le signalement. */
export async function moderateReport(form: FormData) {
  const admin = await requireAdmin();
  const id = str(form, "report_id", 40);
  const action = str(form, "action", 20);
  const { data: report } = await admin.from("reports").select("target_type, target_id").eq("id", id).maybeSingle();
  if (!report) redirect("/admin/signalements");
  if (action === "hide" && report.target_type === "work") {
    await admin.from("works").update({ hidden: true }).eq("id", report.target_id);
  }
  if (action === "hide" && report.target_type === "comment") {
    await admin.from("comments").delete().eq("id", report.target_id);
  }
  // Tous les signalements sur ce même contenu sont classés ensemble.
  await admin.from("reports").update({ status: "resolved" }).eq("target_type", report.target_type).eq("target_id", report.target_id);
  revalidatePath("/", "layout");
  redirect("/admin/signalements");
}

/** Une lecture de plus (classement « En feu »). Ouvert aux visiteurs non connectés. */
export async function countView(workId: string): Promise<void> {
  if (isDemo || !/^[0-9a-f-]{36}$/i.test(workId)) return;
  const supabase = await createSupabaseServer();
  await supabase.rpc("add_view", { work: workId });
}

/** Démo : changer de type de compte pour essayer chaque rôle. */
export async function setDemoRole(role: string): Promise<void> {
  if (!isDemo) return;
  (await cookies()).set(DEMO_ROLE_COOKIE, asDemoRole(role), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}

/** Ajouter ou retirer une publication de « Ma playlist ». */
export async function togglePlaylist(workId: string): Promise<{ inPlaylist: boolean }> {
  const { supabase, user } = await requireProfile();
  const { data: existing } = await supabase
    .from("playlist_items")
    .select("work_id")
    .eq("work_id", workId)
    .eq("profile_id", user.id)
    .maybeSingle();
  if (existing) {
    await supabase.from("playlist_items").delete().eq("work_id", workId).eq("profile_id", user.id);
    return { inPlaylist: false };
  }
  await supabase.from("playlist_items").insert({ work_id: workId, profile_id: user.id });
  return { inPlaylist: true };
}
