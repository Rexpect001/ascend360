import { NextRequest, NextResponse } from "next/server";
import { authorize, delegate, getResource, toData } from "@/lib/admin-api";

type Ctx = { params: Promise<{ resource: string }> };

const MISSING_TABLE =
  "This table doesn't exist in the database yet. Run `npx prisma db push` (see docs/DEPLOY.md), then reload.";

export async function GET(request: NextRequest, { params }: Ctx) {
  const auth = await authorize(request, false);
  if (auth instanceof NextResponse) return auth;
  const r = getResource((await params).resource);
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const rows = await delegate(r).findMany({ orderBy: r.orderBy, take: 2000 });
    return NextResponse.json({ data: rows });
  } catch (e) {
    console.error(`[admin:${r.key}]`, (e as Error).message.slice(-300));
    return NextResponse.json({ data: [], error: MISSING_TABLE }, { status: 200 });
  }
}

export async function POST(request: NextRequest, { params }: Ctx) {
  const auth = await authorize(request, true);
  if (auth instanceof NextResponse) return auth;
  const r = getResource((await params).resource);
  if (!r || r.readOnly) return NextResponse.json({ error: "Not allowed" }, { status: 405 });
  const result = toData(r, await request.json().catch(() => ({})));
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
  try {
    const row = await delegate(r).create({ data: result.data });
    return NextResponse.json({ data: row }, { status: 201 });
  } catch (e) {
    const msg = (e as Error).message;
    console.error(`[admin:${r.key}] create`, msg.slice(-300));
    if (/Unique constraint/i.test(msg)) return NextResponse.json({ error: "An item with the same title and date already exists." }, { status: 409 });
    return NextResponse.json({ error: /does not exist/i.test(msg) ? MISSING_TABLE : "Could not save." }, { status: 500 });
  }
}
