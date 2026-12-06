import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, type JWTPayload } from "@/lib/auth";
import { ADMIN_RESOURCES, fromLagosInput, type AdminField, type AdminResource } from "@/lib/admin-resources";
import { slugify } from "@/lib/utils";

type Delegate = {
  findMany: (args: unknown) => Promise<unknown[]>;
  create: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
  delete: (args: unknown) => Promise<unknown>;
};

export function delegate(r: AdminResource): Delegate {
  return (prisma as unknown as Record<string, Delegate>)[r.model];
}

export function getResource(key: string) {
  return ADMIN_RESOURCES[key];
}

/** Any signed-in user can read; only ADMIN/EDITOR can write. */
export async function authorize(request: NextRequest, write: boolean): Promise<JWTPayload | NextResponse> {
  const user = await requireAuth(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (write && !["ADMIN", "EDITOR"].includes(user.role)) {
    return NextResponse.json({ error: "Your role can't make changes." }, { status: 403 });
  }
  return user;
}

const optionalUrl = z.union([z.literal(""), z.url("Must be a full URL starting with https://")]).optional();

function fieldSchema(f: AdminField): z.ZodTypeAny {
  switch (f.type) {
    case "checkbox":
      return z.boolean().optional();
    case "number":
      return z.union([z.number(), z.literal(""), z.null()]).optional();
    case "datetime":
      return f.required ? z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time") : z.string().optional();
    case "url":
    case "image":
    case "file":
      return f.required ? z.url("Must be a full URL") : optionalUrl;
    case "select":
      return f.required
        ? z.enum(f.options!.map((o) => o.value) as [string, ...string[]])
        : z.union([z.literal(""), z.enum(f.options!.map((o) => o.value) as [string, ...string[]])]).optional();
    default:
      return f.required ? z.string().trim().min(1, `${f.label} is required`).max(5000) : z.string().trim().max(5000).optional();
  }
}

/** Validate a request body against a resource and convert it to Prisma data. */
export function toData(r: AdminResource, body: unknown): { data: Record<string, unknown> } | { error: string } {
  const shape = Object.fromEntries(r.fields.map((f) => [f.name, fieldSchema(f)]));
  const parsed = z.object(shape).safeParse(body);
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`).join("; ") };
  const v = parsed.data as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  for (const f of r.fields) {
    const val = v[f.name];
    if (val === undefined) continue;
    if (f.type === "datetime") data[f.name] = val ? fromLagosInput(String(val)) : null;
    else if (f.type === "number") data[f.name] = val === "" || val === null ? (f.default ?? null) : Number(val);
    else if (f.type === "checkbox") data[f.name] = !!val;
    else data[f.name] = val === "" ? null : val;
  }
  if (r.key === "sessions" && data.title) {
    const date = data.startsAt instanceof Date ? data.startsAt.toISOString().slice(0, 10) : "";
    data.slug = `${slugify(String(data.title))}-${date}`.slice(0, 120);
  }
  return { data };
}
