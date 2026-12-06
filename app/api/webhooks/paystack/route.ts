import { NextRequest, NextResponse } from "next/server";
import { recordVerifiedTransaction, validSignature, verifyTransaction } from "@/lib/paystack";

/**
 * Paystack webhook. Set this URL in Paystack Dashboard → Settings → API Keys & Webhooks:
 *   https://<your-domain>/api/webhooks/paystack
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (event.event === "charge.success" && event.data?.reference) {
    try {
      // Re-verify with the API rather than trusting the payload amount.
      const tx = await verifyTransaction(event.data.reference);
      await recordVerifiedTransaction(tx);
    } catch (e) {
      console.error("[paystack webhook]", (e as Error).message);
      return NextResponse.json({ ok: false }, { status: 500 }); // Paystack will retry
    }
  }
  return NextResponse.json({ ok: true });
}
