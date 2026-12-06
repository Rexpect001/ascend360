import Link from "next/link";
import { BadgeCheck, FileText, Download, Scale, Users, ShieldCheck, BookOpen, Banknote } from "lucide-react";
import { ORG } from "@/lib/site";
import { getSettings, cacDisplay } from "@/lib/settings";
import { getDocuments, getTeam, type DocumentItem } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import Placeholder from "@/components/site/Placeholder";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Transparency & governance",
  description:
    "Registration details, governing documents, board of trustees, annual reports, financial summaries and policies of the Alabi Johnson Humanitarian Foundation (The AJ Foundation).",
  path: "/transparency",
});

const CATEGORIES = [
  { key: "registration", title: "Registration", icon: BadgeCheck, need: "CAC certificate of registration (PDF)" },
  { key: "governance", title: "Governing documents", icon: Scale, need: "Constitution / memorandum and articles of association" },
  { key: "report", title: "Annual & impact reports", icon: BookOpen, need: "Annual report(s) and impact report(s)" },
  { key: "financial", title: "Financial summaries", icon: Banknote, need: "Annual financial statements or summaries (income, expenditure, reserves)" },
  { key: "policy", title: "Policies", icon: ShieldCheck, need: "Safeguarding policy, code of conduct, conflict of interest, anti-fraud & whistleblowing, data protection" },
] as const;

function DocList({ docs }: { docs: DocumentItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <FileText size={20} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
            <div>
              <p className="font-semibold text-ink">
                {d.title}
                {d.year ? <span className="font-normal text-muted"> · {d.year}</span> : null}
              </p>
              {d.description && <p className="text-sm text-muted">{d.description}</p>}
            </div>
          </div>
          <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline shrink-0">
            <Download size={16} aria-hidden="true" /> Download<span className="sr-only"> {d.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default async function TransparencyPage() {
  const [s, docs, team] = await Promise.all([getSettings(), getDocuments(), getTeam()]);
  const cac = cacDisplay(s);
  const trustees = team.filter((m) => m.roleType === "TRUSTEE");

  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Transparency & governance"
        title="Everything a funder needs to check us."
        intro="Our legal identity, governing documents, board, reports, finances and policies — in one place."
      />

      {/* Legal identity */}
      <section className="section" aria-labelledby="identity">
        <div className="container-site">
          <div className="card overflow-hidden">
            <div className="bg-sand-100 px-6 py-4 md:px-8">
              <h2 id="identity" className="text-2xl">Legal identity</h2>
            </div>
            <dl className="grid gap-x-10 px-6 py-2 md:grid-cols-2 md:px-8">
              {[
                ["Registered name", ORG.legalName],
                ["Operating (brand) name", ORG.brand],
                ["Former name", `${ORG.formerName} (until 2026)`],
                ["Registered with", "Corporate Affairs Commission (CAC), Nigeria"],
                ["Registration number", cac.value],
                ["Legal form", null],
                ["Founded", String(ORG.foundedYear)],
                ["Formally registered", String(ORG.registeredYear)],
                ["Registered address", s["legal.registeredAddress"]],
                ["Contact", s["contact.email"]],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1 border-b border-line py-4 sm:flex-row sm:justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-semibold text-ink sm:text-right">{v ?? <Placeholder inline>{String(k).toLowerCase()}</Placeholder>}</dd>
                </div>
              ))}
            </dl>
            <div className="px-6 py-5 md:px-8">
              {!cac.verified && <Placeholder>Full CAC number to confirm; also confirm registration year (the number contains “2026” but the organisation was registered in {ORG.registeredYear}).</Placeholder>}
              <Placeholder className="mt-3">Legal form (e.g. Incorporated Trustees under Part F of CAMA 2020, or company limited by guarantee).</Placeholder>
              {s["docs.cacCertificateUrl"] ? (
                <a href={s["docs.cacCertificateUrl"]} target="_blank" rel="noopener noreferrer" className="btn btn-brand mt-4">
                  <Download size={18} aria-hidden="true" /> View CAC certificate
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Board */}
      <section className="section bg-sand-50 !pt-12" aria-labelledby="board">
        <div className="container-site">
          <h2 id="board" className="flex items-center gap-3"><Users className="text-brand-700" aria-hidden="true" /> Board of Trustees</h2>
          {trustees.length ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trustees.map((t) => (
                <li key={t.id} className="card p-5">
                  <p className="font-semibold text-ink">{t.name}</p>
                  <p className="text-sm text-muted">{t.title}</p>
                </li>
              ))}
            </ul>
          ) : (
            <Placeholder className="mt-6">Board list — add trustees in Admin → Team with role “Trustee”.</Placeholder>
          )}
          <p className="mt-6 text-ink-soft">
            Full profiles are on our <Link href="/team" className="link">Team page</Link>.
          </p>
          <Placeholder className="mt-4">Governance practice: how often the board meets, how trustees are appointed, and any independent trustees.</Placeholder>
        </div>
      </section>

      {/* Documents */}
      <section className="section" aria-labelledby="docs">
        <div className="container-site">
          <h2 id="docs">Documents</h2>
          <div className="mt-8 space-y-8">
            {CATEGORIES.map((c) => {
              const list = docs.filter((d) => d.category === c.key);
              const Icon = c.icon;
              return (
                <section key={c.key} id={c.key === "policy" ? "policies" : c.key} className="card scroll-mt-24 p-6 md:p-8" aria-labelledby={`cat-${c.key}`}>
                  <h3 id={`cat-${c.key}`} className="flex items-center gap-3 text-xl"><Icon size={22} className="text-brand-700" aria-hidden="true" /> {c.title}</h3>
                  <div className="mt-4">
                    {list.length ? <DocList docs={list} /> : <Placeholder>{c.need} — upload in Admin → Documents.</Placeholder>}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-sand-100 !py-14">
        <div className="container-site grid gap-6 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-2xl">Raising a concern</h2>
            <p className="mt-2 text-ink-soft">
              To report a safeguarding concern or suspected misconduct, email <a className="link" href={`mailto:${s["contact.email"]}`}>{s["contact.email"]}</a> with
              “Confidential” in the subject line. Concerns are handled by a trustee.
            </p>
            <Placeholder className="mt-3">Name a designated safeguarding lead and a dedicated confidential reporting address.</Placeholder>
          </div>
          <div className="md:text-right">
            <Link href="/partner#enquire" className="btn btn-brand">Request a due-diligence pack</Link>
          </div>
        </div>
      </section>
    </>
  );
}
