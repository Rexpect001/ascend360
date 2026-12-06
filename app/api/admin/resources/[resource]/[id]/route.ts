import { NextRequest, NextResponse } from "next/server";
import { authorize, delegate, getResource, toData } from "@/lib/admin-api";

type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function PUT(request: NextRequest, { params }: Ctx) {
  const auth = await authorize(request, true);
  if (auth instanceof NextResponse) return auth;
  const { resource, id } = await params;
  const r = getResource(resource);
  if (!r || r.readOnly) return NextResponse.json({ error: "Not allowed" }, { status: 405 });
  const result = toData(r, await request.json().catch(() => ({})));
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
  try {
    const row = await delegate(r).update({ where: { id }, data: result.data });
    return NextResponse.json({ data: row });
  } catch (e) {
    console.error(`[admin:${r.key}] update`, (e as Error).message.slice(-300));
    return NextResponse.json({ error: "Could not save." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const auth = await authorize(request, true);
  if (auth instanceof NextResponse) return auth;
  const { resource, id } = await params;
  const r = getResource(resource);
  // Donations are financial records — never deletable from the UI.
  if (!r || r.key === "donations") return NextResponse.json({ error: "Not allowed" }, { status: 405 });
  try {
    await delegate(r).delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(`[admin:${r.key}] delete`, (e as Error).message.slice(-300));
    return NextResponse.json({ error: "Could not delete." }, { status: 500 });
  }
}
