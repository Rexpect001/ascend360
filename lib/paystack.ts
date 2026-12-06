import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendDonationNotification, sendDonationReceipt } from "@/lib/email";

/**
 * Paystack integration (NGN, plus USD if enabled on the Paystack account).
 * Docs: https://paystack.com/docs/api/transaction/
 *
 * Env:
 *   PAYSTACK_SECRET_KEY  — sk_live_… / sk_test_…  (server only)
 *   PAYSTACK_CURRENCIES  — comma list of enabled currencies, default "NGN"
 */
const API = "https://api.paystack.co";

export const CURRENCIES = (process.env.PAYSTACK_CURRENCIES || "NGN")
  .split(",")
  .map((c) => c.trim().toUpperCase())
  .filter((c) => c === "NGN" || c === "USD") as ("NGN" | "USD")[];

export function paystackConfigured() {
  return !!process.env.PAYSTACK_SECRET_KEY;
}

export function amountLabel(minor: number, currency: string) {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(minor / 100);
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  const json = (await res.json()) as { status: boolean; message: string; data: T };
  if (!res.ok || !json.status) throw new Error(json.message || `Paystack error ${res.status}`);
  return json.data;
}

export async function initializeTransaction(opts: {
  email: string;
  amountMinor: number;
  currency: string;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}) {
  return call<{ authorization_url: string; access_code: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: opts.email,
      amount: opts.amountMinor,
      currency: opts.currency,
      reference: opts.reference,
      callback_url: opts.callbackUrl,
      metadata: opts.metadata,
    }),
  });
}

export type PaystackTx = {
  status: "success" | "failed" | "abandoned" | string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
  customer: { email: string };
  metadata?: { name?: string } | null;
};

export async function verifyTransaction(reference: string) {
  return call<PaystackTx>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** Validates the x-paystack-signature header (HMAC-SHA512 of the raw body). */
export function validSignature(rawBody: string, signature: string | null) {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const hash = crypto.createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(rawBody).digest("hex");
  const a = Buffer.from(hash);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Record a verified transaction. Idempotent: the receipt is sent only the
 * first time a reference moves to SUCCESS (the callback page and the webhook
 * may both call this).
 */
export async function recordVerifiedTransaction(tx: PaystackTx) {
  const status = tx.status === "success" ? "SUCCESS" : tx.status === "abandoned" ? "ABANDONED" : "FAILED";
  let firstSuccess = false;
  let name: string | null = tx.metadata?.name ?? null;
  try {
    if (status === "SUCCESS") {
      const upd = await prisma.donation.updateMany({
        where: { reference: tx.reference, status: { not: "SUCCESS" } },
        data: { status, paidAt: tx.paid_at ? new Date(tx.paid_at) : new Date(), amount: tx.amount, currency: tx.currency },
      });
      firstSuccess = upd.count === 1;
      if (upd.count === 0) {
        // Not created at initialize time (e.g. table was missing then) — create it now.
        const exists = await prisma.donation.findUnique({ where: { reference: tx.reference } });
        if (!exists) {
          await prisma.donation.create({
            data: { reference: tx.reference, amount: tx.amount, currency: tx.currency, email: tx.customer.email, name, status, paidAt: new Date() },
          });
          firstSuccess = true;
        } else {
          name = exists.name;
        }
      }
    } else {
      await prisma.donation.updateMany({ where: { reference: tx.reference, status: "PENDING" }, data: { status } });
    }
  } catch (e) {
    console.error("[paystack] could not record donation:", (e as Error).message.split("\n").slice(-1)[0]);
  }

  if (firstSuccess) {
    const label = amountLabel(tx.amount, tx.currency);
    await Promise.allSettled([
      sendDonationReceipt({ email: tx.customer.email, name, amountLabel: label, reference: tx.reference, date: tx.paid_at ? new Date(tx.paid_at) : new Date() }),
      sendDonationNotification({ email: tx.customer.email, name, amountLabel: label, reference: tx.reference }),
    ]);
  }
  return status;
}
