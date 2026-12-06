import { Resend } from "resend";
import prisma from "@/lib/prisma";
import { ORG, SITE_URL } from "@/lib/site";

const FROM = process.env.EMAIL_FROM || `${ORG.brand} <noreply@ascend360.org>`;
/** Where form notifications go. Override with NOTIFY_EMAIL. */
export const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || "info@ascend360.org";

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

/** Escape user-supplied text before putting it in HTML email. */
export function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function logEmail(opts: { to: string; subject: string; type: string; status: "SENT" | "FAILED"; error?: string }) {
  try {
    await prisma.emailLog.create({ data: opts });
  } catch (e) {
    console.error("[email] Failed to log email:", (e as Error).message);
  }
}

/** Branded wrapper. `body` must already be escaped/trusted HTML. */
function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#F7F1E6;padding:24px 12px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#3B4256">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E4DDD0">
    <div style="background:#173C8C;padding:22px 28px">
      <div style="color:#ffffff;font:600 20px Georgia,serif">${esc(ORG.brand)}</div>
      <div style="color:#B7CAF0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-top:4px">${esc(title)}</div>
    </div>
    <div style="padding:28px;line-height:1.6;font-size:15px">${body}</div>
    <div style="padding:18px 28px;background:#FCFAF6;border-top:1px solid #E4DDD0;font-size:12px;color:#5B6273;line-height:1.5">
      ${esc(ORG.brand)} is the operating name of the ${esc(ORG.legalName)}, a registered NGO in Nigeria.<br/>
      <a href="${SITE_URL}" style="color:#173C8C">${SITE_URL.replace(/^https?:\/\//, "")}</a>
    </div>
  </div></body></html>`;
}

async function send(opts: { to: string; subject: string; html: string; type: string; replyTo?: string }) {
  const resend = getResend();
  if (!resend) {
    console.log(`[email] RESEND_API_KEY not set — skipping "${opts.subject}" to ${opts.to}`);
    return;
  }
  try {
    const { error } = await resend.emails.send({ from: FROM, to: opts.to, subject: opts.subject, html: opts.html, replyTo: opts.replyTo });
    if (error) throw new Error(error.message);
    await logEmail({ to: opts.to, subject: opts.subject, type: opts.type, status: "SENT" });
  } catch (err) {
    await logEmail({ to: opts.to, subject: opts.subject, type: opts.type, status: "FAILED", error: (err as Error).message });
    console.error("[email] send failed:", (err as Error).message);
  }
}

/* ── Forms ─────────────────────────────────────────────────────────────────── */

export async function sendFormNotification(data: {
  formTitle: string;
  name: string;
  email: string;
  answers: { label: string; value: string }[];
  submissionId: string;
}) {
  const rows = data.answers
    .map(
      (a) =>
        `<tr><td style="padding:8px 12px 8px 0;vertical-align:top;font-weight:600;color:#0B1B3F;width:38%">${esc(a.label)}</td><td style="padding:8px 0;white-space:pre-wrap">${esc(a.value) || "—"}</td></tr>`
    )
    .join("");
  const html = layout(
    `New ${data.formTitle}`,
    `<p style="margin-top:0">New submission from <strong>${esc(data.name)}</strong> (<a href="mailto:${esc(data.email)}" style="color:#173C8C">${esc(data.email)}</a>).</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid #E4DDD0">${rows}</table>
     <p style="margin:24px 0 0"><a href="${SITE_URL}/admin/submissions" style="display:inline-block;background:#F5A524;color:#0B1B3F;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Open in admin</a></p>
     <p style="font-size:12px;color:#5B6273">Submission ID: ${esc(data.submissionId)}</p>`
  );
  await send({ to: NOTIFY_EMAIL, subject: `[${ORG.short}] ${data.formTitle} — ${data.name}`, html, type: "form_notification", replyTo: data.email });
}

export async function sendFormAutoReply(data: { name: string; email: string; formTitle: string; message: string; responseTime: string }) {
  const html = layout(
    "We've received your message",
    `<p style="margin-top:0">Hi ${esc(data.name.split(" ")[0])},</p>
     <p>Thank you — we've received your <strong>${esc(data.formTitle.toLowerCase())}</strong>.</p>
     <p>${esc(data.message)}</p>
     <p>We aim to reply ${esc(data.responseTime)}. In the meantime, you can find upcoming Xcel360 sessions at
       <a href="${SITE_URL}/programs/xcel360" style="color:#173C8C">${SITE_URL.replace(/^https?:\/\//, "")}/programs/xcel360</a>.</p>
     <p>Warm regards,<br/>The ${esc(ORG.short)} team</p>
     <p style="font-size:12px;color:#5B6273">This is an automatic confirmation. To reach us, reply to ${esc(NOTIFY_EMAIL)}.</p>`
  );
  await send({ to: data.email, subject: `We've received your ${data.formTitle.toLowerCase()} — ${ORG.brand}`, html, type: "auto_reply" });
}

/* ── Donations ─────────────────────────────────────────────────────────────── */

export async function sendDonationReceipt(data: { email: string; name?: string | null; amountLabel: string; reference: string; date: Date }) {
  const html = layout(
    "Donation receipt",
    `<p style="margin-top:0">Dear ${esc(data.name || "friend")},</p>
     <p>Thank you for your gift of <strong>${esc(data.amountLabel)}</strong> to ${esc(ORG.brand)}. Your support keeps Xcel360 free for young Nigerians.</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;border-top:1px solid #E4DDD0">
       <tr><td style="padding:8px 0;font-weight:600;color:#0B1B3F">Amount</td><td>${esc(data.amountLabel)}</td></tr>
       <tr><td style="padding:8px 0;font-weight:600;color:#0B1B3F">Date</td><td>${esc(data.date.toUTCString())}</td></tr>
       <tr><td style="padding:8px 0;font-weight:600;color:#0B1B3F">Reference</td><td>${esc(data.reference)}</td></tr>
       <tr><td style="padding:8px 0;font-weight:600;color:#0B1B3F">Recipient</td><td>${esc(ORG.legalName)} (operating as ${esc(ORG.brand)})</td></tr>
     </table>
     <p>Please keep this email as your receipt.</p>
     <p>With gratitude,<br/>The ${esc(ORG.short)} team</p>`
  );
  await send({ to: data.email, subject: `Thank you for your donation — ${ORG.brand}`, html, type: "donation_receipt" });
}

export async function sendDonationNotification(data: { email: string; name?: string | null; amountLabel: string; reference: string }) {
  const html = layout(
    "New donation",
    `<p style="margin-top:0">A donation of <strong>${esc(data.amountLabel)}</strong> was received from ${esc(data.name || "a donor")} (${esc(data.email)}).</p>
     <p>Reference: ${esc(data.reference)}</p>
     <p><a href="${SITE_URL}/admin/donations" style="color:#173C8C">View donations in admin</a></p>`
  );
  await send({ to: NOTIFY_EMAIL, subject: `[${ORG.short}] New donation — ${data.amountLabel}`, html, type: "donation_notification" });
}
