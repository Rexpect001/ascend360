import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { SETTINGS_DEFAULTS, SETTINGS_SCHEMA } from "@/lib/site";
import { getSettings } from "@/lib/settings";

const KEYS = Object.keys(SETTINGS_DEFAULTS);
const URL_KEYS = new Set(SETTINGS_SCHEMA.flatMap((g) => g.fields).filter((f) => f.type === "url").map((f) => f.key as string));
const NUM_KEYS = new Set(SETTINGS_SCHEMA.flatMap((g) => g.fields).filter((f) => f.type === "number").map((f) => f.key as string));

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ data: await getSettings() });
}

/** Only ADMINs can change site-wide facts (legal, bank, stats). */
export async function PUT(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Only admins can change site settings." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = z.record(z.string(), z.string().max(2000).nullable()).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const errors: string[] = [];
  const entries = Object.entries(parsed.data).filter(([k]) => KEYS.includes(k));
  for (const [k, v] of entries) {
    const val = (v ?? "").trim();
    if (!val) continue;
    if (URL_KEYS.has(k) && !/^https?:\/\/\S+$/.test(val)) errors.push(`${k}: must be a full URL starting with https://`);
    if (NUM_KEYS.has(k) && !/^\d+$/.test(val)) errors.push(`${k}: must be a whole number`);
  }
  if (errors.length) return NextResponse.json({ error: errors.join("; ") }, { status: 400 });

  await prisma.$transaction(
    entries.map(([key, v]) =>
      prisma.siteConfig.upsert({ where: { key }, update: { value: (v ?? "").trim() }, create: { key, value: (v ?? "").trim() } })
    )
  );
  return NextResponse.json({ success: true, data: await getSettings() });
}
