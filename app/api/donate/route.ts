import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createRateLimiter, getIp } from "@/lib/rateLimit";
import { CURRENCIES, initializeTransaction, paystackConfigured } from "@/lib/paystack";
import { SITE_URL } from "@/lib/site";

const limiter = createRateLimiter("donate", { windowMs: 10 * 60 * 1000, max: 10 });

const MIN = { NGN: 500, USD: 2 } as const; // major units
const MAX = { NGN: 10_000_000, USD: 50_000 } as const;

const schema = z.object({
  amount: z.number().positive(),
  currency: z.enum(["NGN", "USD"]),
  email: z.email().max(200),
  name: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(500).optional().default(""),
  tier: z.string().max(60).optional(),
});

export async function POST(request: NextRequest) {
  if (!limiter.check(getIp(request))) {
    return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });
  }
  if (!paystackConfigured()) {
    return NextResponse.json(
      { error: "Online card payments are being set up. Please use the bank transfer details on this page for now." },
      { status: 503 }
    );
  }
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please check the amount and email address." }, { status: 400 });
  const d = parsed.data;

  if (!CURRENCIES.includes(d.currency)) {
    return NextResponse.json({ error: `${d.currency} payments are not available yet.` }, { status: 400 });
  }
  if (d.amount < MIN[d.currency] || d.amount > MAX[d.currency]) {
    return NextResponse.json({ error: `Please enter an amount between ${MIN[d.currency].toLocaleString()} and ${MAX[d.currency].toLocaleString()} ${d.currency}.` }, { status: 400 });
  }

  const amountMinor = Math.round(d.amount * 100);
  const reference = `AJF-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`.toUpperCase();

  try {
    await prisma.donation.create({
      data: { reference, amount: amountMinor, currency: d.currency, email: d.email.toLowerCase(), name: d.name || null, message: d.message || null, tier: d.tier || null },
    });
  } catch (e) {
    console.error("[donate] could not pre-record donation:", (e as Error).message.split("\n").slice(-1)[0]);
  }

  try {
    const tx = await initializeTransaction({
      email: d.email,
      amountMinor,
      currency: d.currency,
      reference,
      callbackUrl: `${SITE_URL}/donate/thank-you`,
      metadata: { name: d.name, tier: d.tier, message: d.message, custom_fields: [{ display_name: "Donor name", variable_name: "donor_name", value: d.name || "—" }] },
    });
    return NextResponse.json({ url: tx.authorization_url, reference });
  } catch (e) {
    console.error("[donate] initialize failed:", (e as Error).message);
    return NextResponse.json({ error: "We couldn't start the payment. Please try again or use bank transfer." }, { status: 502 });
  }
}
