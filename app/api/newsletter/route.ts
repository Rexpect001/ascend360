import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { createRateLimiter, getIp } from "@/lib/rateLimit";

const limiter = createRateLimiter("newsletter", { windowMs: 60 * 60 * 1000, max: 5 });
const schema = z.object({ email: z.email().max(200), source: z.string().max(200).optional(), website: z.string().optional() });

/** Optional sync to an email-marketing provider. Failures are logged, never shown to the visitor. */
async function syncProvider(email: string) {
  // Resend (already used for transactional email)
  if (process.env.RESEND_API_KEY && (process.env.RESEND_SEGMENT_ID || process.env.RESEND_AUDIENCE_ID)) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      if (process.env.RESEND_SEGMENT_ID) {
        await resend.contacts.create({ email, unsubscribed: false, segments: [{ id: process.env.RESEND_SEGMENT_ID }] });
      } else {
        await resend.contacts.create({ email, unsubscribed: false, audienceId: process.env.RESEND_AUDIENCE_ID! });
      }
    } catch (e) {
      console.error("[newsletter] resend sync failed:", (e as Error).message);
    }
  }
  // Mailchimp (alternative)
  const key = process.env.MAILCHIMP_API_KEY;
  const list = process.env.MAILCHIMP_LIST_ID;
  if (key && list) {
    const dc = key.split("-")[1];
    try {
      const res = await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${list}/members`, {
        method: "POST",
        headers: { Authorization: `Basic ${Buffer.from(`any:${key}`).toString("base64")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email_address: email, status: "pending" }), // double opt-in
      });
      if (!res.ok && res.status !== 400) console.error("[newsletter] mailchimp status", res.status);
    } catch (e) {
      console.error("[newsletter] mailchimp sync failed:", (e as Error).message);
    }
  }
}

export async function POST(request: NextRequest) {
  if (!limiter.check(getIp(request))) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ success: true }); // honeypot

  const email = parsed.data.email.toLowerCase().trim();
  const source = parsed.data.source?.slice(0, 200) ?? null;

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { status: "SUBSCRIBED" },
      create: { email, source },
    });
  } catch (e) {
    // Table not created yet — keep the signup in the submissions inbox so nobody is lost.
    console.error("[newsletter] subscriber table unavailable:", (e as Error).message.split("\n").slice(-1)[0]);
    try {
      await prisma.contactSubmission.create({
        data: { name: "Newsletter signup", email, message: `Newsletter signup from ${source ?? "site"}`, inquiryType: "OTHER" },
      });
    } catch {
      return NextResponse.json({ error: "Sorry, we couldn't subscribe you right now. Please try again later." }, { status: 500 });
    }
  }

  await syncProvider(email);
  return NextResponse.json({ success: true });
}
