import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Resend } from "resend";

const FROM = process.env.EMAIL_FROM || "noreply@ascend360.org";
const BATCH_SIZE = 100;
const MAX_DAILY = 100;

// GET — email log + campaigns
export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = prisma as any;
  const { searchParams } = new URL(req.url);
  const view = searchParams.get("view") ?? "log";

  if (view === "campaigns") {
    const campaigns = await db.emailCampaign.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(campaigns);
  }

  // Default: email log
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 50;
  const [logs, total] = await Promise.all([
    db.emailLog.findMany({
      orderBy: { sentAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.emailLog.count(),
  ]);

  return NextResponse.json({ logs, total, page, pages: Math.ceil(total / limit) });
}

// POST — create and send campaign
export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "RESEND_API_KEY not configured" }, { status: 503 });

  const { subject, htmlBody, audience, manualRecipients = [], isDraft = false, dailyLimit = 100 } = await req.json();

  if (!subject?.trim()) return NextResponse.json({ error: "Subject is required" }, { status: 400 });
  if (!htmlBody?.trim()) return NextResponse.json({ error: "Body is required" }, { status: 400 });

  const db = prisma as any;
  const emails = new Set<string>();

  // Pull from contact submissions
  if (audience === "submissions" || audience === "both") {
    const subs = await prisma.contactSubmission.findMany({ select: { email: true } });
    subs.forEach((s) => emails.add(s.email.toLowerCase().trim()));
  }

  manualRecipients.forEach((e: string) => { const t = e.toLowerCase().trim(); if (t) emails.add(t); });

  const allRecipients = Array.from(emails);
  if (allRecipients.length === 0) return NextResponse.json({ error: "No recipients found" }, { status: 400 });

  if (isDraft) {
    const campaign = await db.emailCampaign.create({
      data: {
        subject, htmlBody, audience,
        recipients: JSON.stringify(allRecipients),
        totalCount: allRecipients.length,
        sentCount: 0,
        dailyLimit: Math.min(dailyLimit, MAX_DAILY),
        status: "DRAFT",
      },
    });
    return NextResponse.json({ ok: true, campaignId: campaign.id, status: "DRAFT", total: allRecipients.length });
  }

  const limit = Math.min(dailyLimit, MAX_DAILY);
  const firstBatch = allRecipients.slice(0, limit);

  const campaign = await db.emailCampaign.create({
    data: {
      subject, htmlBody, audience,
      recipients: JSON.stringify(allRecipients),
      totalCount: allRecipients.length,
      sentCount: 0,
      dailyLimit: limit,
      status: "SENDING",
    },
  });

  const resend = new Resend(apiKey);
  let sent = 0;

  for (let i = 0; i < firstBatch.length; i += BATCH_SIZE) {
    const chunk = firstBatch.slice(i, i + BATCH_SIZE);
    try {
      const { error } = await resend.batch.send(
        chunk.map((to: string) => ({ from: FROM, to, subject, html: htmlBody }))
      );
      if (!error) {
        sent += chunk.length;
        // Log each send
        await db.emailLog.createMany({
          data: chunk.map((to: string) => ({ to, subject, type: "broadcast", status: "SENT" })),
        });
      }
    } catch (err: any) {
      await db.emailLog.createMany({
        data: chunk.map((to: string) => ({ to, subject, type: "broadcast", status: "FAILED", error: err?.message })),
      });
    }
  }

  const completed = (sent + 0) >= allRecipients.length;
  await db.emailCampaign.update({
    where: { id: campaign.id },
    data: { sentCount: sent, status: completed ? "COMPLETED" : sent === 0 ? "FAILED" : "SENDING" },
  });

  return NextResponse.json({
    ok: true, campaignId: campaign.id,
    total: allRecipients.length, sent,
    remaining: allRecipients.length - sent,
    status: completed ? "COMPLETED" : "SENDING",
  });
}
