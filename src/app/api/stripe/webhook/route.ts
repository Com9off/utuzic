import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createSupabaseAdmin } from "@/lib/supabase/server";

/** Paiement reçu : la réservation passe en « demande envoyée » au créateur. */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "non configuré" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "signature invalide" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.booking_id;
    const purchaseId = session.metadata?.purchase_id;
    const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
    if (purchaseId && session.payment_status === "paid") await completeBeatPurchase(purchaseId, paymentIntent);
    if (bookingId && session.payment_status === "paid") {
      await createSupabaseAdmin()
        .from("bookings")
        .update({
          status: "requested",
          paid_at: new Date().toISOString(),
          stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
        })
        .eq("id", bookingId)
        .eq("status", "pending_payment");
    }
  }
  return NextResponse.json({ received: true });
}

/** Achat d'instru payé : on débloque le téléchargement et on verse sa part au beatmaker tout de suite. */
async function completeBeatPurchase(purchaseId: string, paymentIntent: string | undefined) {
  const admin = createSupabaseAdmin();
  const { data: p } = await admin
    .from("beat_purchases")
    .update({ status: "paid", stripe_payment_intent: paymentIntent })
    .eq("id", purchaseId)
    .eq("status", "pending_payment")
    .select("id, license, price_cents, transferred, beat:beats(id, creator:profiles!beats_creator_id_fkey(stripe_account_id))")
    .maybeSingle();
  if (!p) return;
  const beat = p.beat as unknown as { id: string; creator: { stripe_account_id: string | null } };
  if (p.license === "exclusive") await admin.from("beats").update({ exclusive_sold: true }).eq("id", beat.id);
  if (paymentIntent && beat.creator.stripe_account_id && !p.transferred) {
    const pi = await stripe().paymentIntents.retrieve(paymentIntent);
    await stripe().transfers.create({
      amount: p.price_cents,
      currency: "eur",
      destination: beat.creator.stripe_account_id,
      transfer_group: p.id,
      source_transaction: typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id,
    });
    await admin.from("beat_purchases").update({ transferred: true }).eq("id", p.id);
  }
}
