import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { FORMS, TOPIC_TO_INQUIRY, type FormField, type FormType } from "@/lib/forms";
import { createRateLimiter, getIp } from "@/lib/rateLimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendFormAutoReply, sendFormNotification } from "@/lib/email";
import { getSettings } from "@/lib/settings";

const limiter = createRateLimiter("forms", { windowMs: 60 * 60 * 1000, max: 8 });
const MIN_FILL_MS = 2500; // humans don't complete a form in under ~2.5s

function fieldSchema(f: FormField): z.ZodTypeAny {
  if (f.type === "checkboxes") {
    const arr = z
      .array(z.enum(f.options as unknown as [string, ...string[]]), { message: "Please choose at least one option." })
      .max(f.options!.length);
    return f.required ? arr.min(1, "Please choose at least one option.") : arr.default([]);
  }
  if (f.type === "consent") {
    return f.required ? z.literal(true, { message: "Please tick this box to continue." }) : z.boolean().default(false);
  }
  let s = z.string({ error: "This field is required." }).trim().max(f.maxLength ?? 500, `Please keep this under ${f.maxLength ?? 500} characters.`);
  if (f.type === "select") {
    const opts = f.options as unknown as [string, ...string[]];
    return f.required ? z.enum(opts, { message: "Please choose an option." }) : z.union([z.enum(opts), z.literal("")]).default("");
  }
  if (f.required) s = s.min(1, "This field is required.");
  let schema: z.ZodTypeAny = s;
  if (f.type === "email") schema = s.pipe(z.email("Please enter a valid email address."));
  if (f.type === "url") schema = f.required ? s.pipe(z.url("Please enter a valid link.")) : z.union([z.literal(""), s.pipe(z.url("Please enter a valid link."))]);
  if (f.type === "tel") schema = f.required ? s.regex(/^[+\d][\d\s()-]{6,}$/, "Please enter a valid phone number.") : z.union([z.literal(""), s.regex(/^[+\d][\d\s()-]{6,}$/, "Please enter a valid phone number.")]);
  // Optional fields may be omitted entirely.
  return f.required ? schema : schema.optional().default("");
}

function display(v: unknown): string {
  if (Array.isArray(v)) return v.join(", ");
  if (v === true) return "Yes";
  if (v === false) return "No";
  return String(v ?? "");
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const def = FORMS[type as FormType];
  if (!def) return NextResponse.json({ error: "Unknown form." }, { status: 404 });

  const ip = getIp(request);
  if (!limiter.check(ip)) {
    return NextResponse.json({ error: "Too many submissions from your connection. Please try again later." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Spam traps: honeypot filled, or submitted impossibly fast → pretend success.
  if ((typeof body.website === "string" && body.website.trim() !== "") || (typeof body.elapsedMs === "number" && body.elapsedMs < MIN_FILL_MS)) {
    return NextResponse.json({ success: true });
  }

  if (!(await verifyTurnstile(body.turnstileToken as string | undefined, ip))) {
    return NextResponse.json({ error: "We couldn't verify you're human. Please refresh the page and try again." }, { status: 400 });
  }

  const shape = Object.fromEntries(def.fields.map((f) => [f.name, fieldSchema(f)]));
  const parsed = z.object(shape).safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json({ error: "Please check the highlighted fields.", fieldErrors }, { status: 400 });
  }
  const data = parsed.data as Record<string, unknown>;

  const name = String(data.name);
  const email = String(data.email).toLowerCase();
  const answers = def.fields
    .filter((f) => f.type !== "consent" && f.name !== "name" && f.name !== "email")
    .map((f) => ({ label: f.label.replace(/\s*\(optional\)$/, ""), value: display(data[f.name]) }));
  const message = answers.map((a) => `${a.label}: ${a.value || "—"}`).join("\n");
  const inquiryType = type === "contact" ? (TOPIC_TO_INQUIRY[String(data.topic)] ?? "OTHER") : def.inquiryType;

  let submissionId: string;
  try {
    const row = await prisma.contactSubmission.create({
      data: {
        name,
        email,
        message,
        inquiryType,
        formType: type,
        phone: (data.phone as string) || null,
        organization: (data.organization as string) || null,
        data: JSON.parse(JSON.stringify(data)),
      },
    });
    submissionId = row.id;
  } catch (e) {
    // Fallback if the new columns / MENTOR enum have not been pushed to the DB yet.
    console.error("[forms] full insert failed, retrying minimal:", (e as Error).message.split("\n").slice(-1)[0]);
    try {
      const row = await prisma.contactSubmission.create({
        data: {
          name,
          email,
          message: `[${def.title}]\n${message}`,
          inquiryType: inquiryType === "MENTOR" ? "VOLUNTEER" : inquiryType,
        },
      });
      submissionId = row.id;
    } catch (e2) {
      console.error("[forms] insert failed:", e2);
      return NextResponse.json({ error: "We couldn't save your submission. Please try again, or email us directly." }, { status: 500 });
    }
  }

  const settings = await getSettings();
  // Send emails without blocking the response for too long
  await Promise.allSettled([
    sendFormNotification({ formTitle: def.noun.charAt(0).toUpperCase() + def.noun.slice(1), name, email, answers, submissionId }),
    sendFormAutoReply({ name, email, formTitle: def.noun, message: def.success, responseTime: settings["contact.responseTime"] ?? "soon" }),
  ]);

  return NextResponse.json({ success: true, id: submissionId });
}
