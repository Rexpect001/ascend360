import Link from "next/link";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { findBioMismatches } from "@/lib/team-check";
import { DONATION_TIERS, PARTNER_TIERS, PROBLEM_STATS } from "@/lib/site";
import { DOC_CATEGORIES } from "@/lib/admin-resources";

export const dynamic = "force-dynamic";

type Check = { label: string; ok: boolean; warn?: boolean; detail?: string; href?: string };

async function count(fn: () => Promise<number>): Promise<number | null> {
  try {
    return await fn();
  } catch {
    return null; // table missing
  }
}

export default async function LaunchChecklistPage() {
  const s = await getSettings();

  const [sessionsUp, partners, docsByCat, team, storiesOk, storiesUnverified, subs] = await Promise.all([
    count(() => prisma.xcelSession.count({ where: { isPublished: true, startsAt: { gte: new Date() } } })),
    count(() => prisma.partner.count({ where: { isActive: true } })),
    (async () => {
      try {
        const rows = await prisma.document.groupBy({ by: ["category"], _count: true, where: { isPublic: true } });
        return Object.fromEntries(rows.map((r) => [r.category, r._count])) as Record<string, number>;
      } catch {
        return null;
      }
    })(),
    prisma.teamMember.findMany({ where: { isActive: true }, select: { id: true, name: true, title: true, roleType: true, bio: true, imageUrl: true, linkedinUrl: true } }).catch(() => []),
    count(() => prisma.impactStory.count({ where: { isPublished: true, consentConfirmed: true } })),
    count(() => prisma.impactStory.count({ where: { isPublished: true, consentConfirmed: false } })),
    count(() => prisma.newsletterSubscriber.count()),
  ]);

  const mismatches = findBioMismatches(team);
  const tablesOk = sessionsUp !== null && partners !== null && docsByCat !== null && storiesOk !== null && subs !== null;

  const sections: { title: string; checks: Check[] }[] = [
    {
      title: "Database",
      checks: [
        {
          label: "New tables and columns created (prisma db push)",
          ok: tablesOk,
          detail: tablesOk ? undefined : "Run `npx prisma db push` against the production database — see docs/DEPLOY.md.",
        },
      ],
    },
    {
      title: "Legal identity (grant-critical)",
      checks: [
        { label: "Full CAC registration number", ok: !!s["legal.cacNumber"], href: "/admin/settings" },
        { label: "Registered address", ok: !!s["legal.registeredAddress"], href: "/admin/settings" },
        { label: "CAC certificate uploaded", ok: !!s["docs.cacCertificateUrl"] || !!docsByCat?.registration, href: "/admin/content/documents" },
        ...DOC_CATEGORIES.filter((c) => c.value !== "registration").map((c) => ({
          label: `Documents: ${c.label}`,
          ok: !!docsByCat?.[c.value],
          href: "/admin/content/documents",
        })),
      ],
    },
    {
      title: "Team",
      checks: [
        { label: "Trustees listed", ok: team.some((m) => m.roleType === "TRUSTEE"), href: "/admin/team" },
        { label: "Every member has a bio", ok: team.length > 0 && team.every((m) => !!m.bio), detail: team.filter((m) => !m.bio).map((m) => m.name).join(", ") || undefined, href: "/admin/team" },
        { label: "Every member has a photo", ok: team.length > 0 && team.every((m) => !!m.imageUrl), detail: team.filter((m) => !m.imageUrl).map((m) => m.name).join(", ") || undefined, href: "/admin/team" },
        {
          label: "Bios match the right person and brand",
          ok: Object.keys(mismatches).length === 0,
          detail: Object.entries(mismatches).map(([id, p]) => `${team.find((m) => m.id === id)?.name}: ${p.join("; ")}`).join(" · ") || undefined,
          href: "/admin/team",
        },
      ],
    },
    {
      title: "Content",
      checks: [
        { label: "Verified, consented student stories", ok: (storiesOk ?? 0) > 0, href: "/admin/impact" },
        { label: "No published-but-unverified stories", ok: (storiesUnverified ?? 0) === 0, warn: true, detail: storiesUnverified ? `${storiesUnverified} published story(ies) hidden until verified` : undefined, href: "/admin/impact" },
        { label: "Featured story chosen for the home page", ok: !!s["home.featuredStoryId"], href: "/admin/settings" },
        { label: "An upcoming Xcel360 session", ok: (sessionsUp ?? 0) > 0, warn: true, href: "/admin/content/sessions" },
        { label: "Partner logos (with permission)", ok: (partners ?? 0) > 0, href: "/admin/content/partners" },
        { label: "Partner count stat", ok: !!s["stats.partners"], warn: true, href: "/admin/settings" },
        { label: "Impact report PDF", ok: !!s["docs.impactReportUrl"], href: "/admin/settings" },
        { label: "Presentation Day details", ok: !!s["xcel.presentationDay"], warn: true, href: "/admin/settings" },
        { label: "Social media links", ok: !!(s["social.x"] || s["social.linkedin"] || s["social.instagram"]), href: "/admin/settings" },
        { label: "Phone / WhatsApp", ok: !!s["contact.phone"], warn: true, href: "/admin/settings" },
      ],
    },
    {
      title: "Donations",
      checks: [
        { label: "Paystack secret key (PAYSTACK_SECRET_KEY)", ok: !!process.env.PAYSTACK_SECRET_KEY },
        { label: "Paystack webhook set to /api/webhooks/paystack", ok: false, warn: true, detail: "Confirm in Paystack Dashboard → Settings → API Keys & Webhooks." },
        { label: "Bank account name & number", ok: !!(s["bank.accountName"] && s["bank.accountNumber"] && s["bank.name"]), href: "/admin/settings" },
        { label: "What each donation amount funds", ok: [...DONATION_TIERS.NGN, ...DONATION_TIERS.USD].every((t) => !!t.funds), detail: "Edit DONATION_TIERS in lib/site.ts" },
      ],
    },
    {
      title: "Copy that needs your confirmation (in code)",
      checks: [
        { label: "Sponsorship tier amounts", ok: PARTNER_TIERS.every((t) => !!t.amount), detail: "Edit PARTNER_TIERS in lib/site.ts" },
        { label: "Context statistics verified", ok: PROBLEM_STATS.every((p) => p.verified), detail: "Edit PROBLEM_STATS in lib/site.ts" },
      ],
    },
    {
      title: "Services & environment",
      checks: [
        { label: "Site URL (NEXT_PUBLIC_SITE_URL)", ok: !!process.env.NEXT_PUBLIC_SITE_URL, detail: process.env.NEXT_PUBLIC_SITE_URL },
        { label: "Email sending (RESEND_API_KEY)", ok: !!process.env.RESEND_API_KEY },
        { label: "Verified sender (EMAIL_FROM)", ok: !!process.env.EMAIL_FROM, detail: process.env.EMAIL_FROM },
        { label: "Spam protection (Turnstile keys)", ok: !!(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY) },
        { label: "File uploads (S3 / R2)", ok: !!(process.env.AWS_ACCESS_KEY_ID && process.env.S3_BUCKET_NAME) },
        { label: "Analytics (Plausible) — optional", ok: !!process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN, warn: true },
        { label: "Newsletter sync (Resend segment or Mailchimp) — optional", ok: !!(process.env.RESEND_SEGMENT_ID || process.env.RESEND_AUDIENCE_ID || process.env.MAILCHIMP_API_KEY), warn: true },
        { label: "Placeholders hidden for launch (NEXT_PUBLIC_SHOW_PLACEHOLDERS=false)", ok: process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "false", warn: true, detail: "Set only after every item above is done." },
      ],
    },
  ];

  const all = sections.flatMap((x) => x.checks);
  const blocking = all.filter((c) => !c.ok && !c.warn).length;

  return (
    <AdminShell title="Launch checklist" subtitle="Live status of everything needed before the site is shared with funders. Refresh after making changes.">
      <div className="mb-6 flex items-center gap-3 rounded-lg border border-[#E4DDD0] bg-white p-5">
        {blocking === 0 ? <CheckCircle2 className="text-green-700" /> : <AlertTriangle className="text-amber-600" />}
        <p className="font-semibold text-[#333]">
          {blocking === 0 ? "No blocking items. Run the manual checks in docs/LAUNCH-CHECKLIST.md." : `${blocking} blocking item${blocking === 1 ? "" : "s"} remaining.`}
        </p>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {sections.map((sec) => (
          <section key={sec.title} className="rounded-lg border border-[#E4DDD0] bg-white p-5">
            <h2 className="!text-base !font-sans font-bold text-[#173C8C] mb-3">{sec.title}</h2>
            <ul className="space-y-2.5">
              {sec.checks.map((c) => (
                <li key={c.label} className="flex gap-3 text-sm">
                  {c.ok ? (
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-700" aria-label="Done" />
                  ) : c.warn ? (
                    <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" aria-label="Recommended" />
                  ) : (
                    <XCircle size={18} className="mt-0.5 shrink-0 text-red-600" aria-label="Missing" />
                  )}
                  <div>
                    {c.href ? <Link href={c.href} className="font-medium text-[#333] hover:underline">{c.label}</Link> : <span className="font-medium text-[#333]">{c.label}</span>}
                    {c.detail && <p className="text-xs text-[#5B6273]">{c.detail}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AdminShell>
  );
}
