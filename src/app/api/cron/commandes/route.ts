import { NextResponse, type NextRequest } from "next/server";
import { isDemo } from "@/lib/config";
import { settleAllDue } from "@/lib/orders";

/**
 * Tâche planifiée (Vercel Cron, une fois par jour) : rembourse les demandes non acceptées sous 48 h
 * et paie les livraisons non validées sous 72 h. Les commandes sont aussi réglées dès qu'on les ouvre.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "non autorisé" }, { status: 401 });
  }
  if (isDemo) return NextResponse.json({ settled: 0 });
  return NextResponse.json({ settled: await settleAllDue() });
}
