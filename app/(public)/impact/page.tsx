import Link from "next/link";
import { Download, FileText } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { getStories, getPastSessions, plainText } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { SDGS } from "@/lib/site";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import StatsStrip from "@/components/site/StatsStrip";
import Testimonial from "@/components/site/Testimonial";
import Placeholder from "@/components/site/Placeholder";
import Reveal from "@/components/site/Reveal";
import CtaBand from "@/components/site/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Our impact",
  description:
    "Verified results from The AJ Foundation: 500+ students reached across all 36 Nigerian states and 10+ scholarships won, including the Mastercard Foundation Scholars Program.",
  path: "/impact",
});

export default async function ImpactPage() {
  const [s, stories, past] = await Promise.all([getSettings(), getStories(), getPastSessions(100)]);
  const recordedAttendance = past.reduce((n, x) => n + (x.attendees ?? 0), 0);

  return (
    <>
      <PageHero
        eyebrow="Impact"
        title="Evidence first. Stories second. Never inflated."
        intro="These are the numbers we can stand behind. When we can't verify something, we don't publish it."
      />

      <section className="section" aria-labelledby="numbers">
        <div className="container-site">
          <SectionHeading eyebrow="Headline numbers" title={<span id="numbers">What we&apos;ve achieved since 2022</span>} />
          <div className="mt-10"><StatsStrip s={s} /></div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg bg-sand-100 p-6 text-sm text-ink-soft">
              <h3 className="font-sans text-base font-bold text-ink">How we count</h3>
              <p className="mt-2">
                “Students reached” counts unique students who registered for or attended Xcel360 sessions. “Scholarships won”
                counts awards confirmed by the student. Figures are reviewed before each update.
              </p>
              <Placeholder className="mt-3">Confirm this methodology statement matches how you actually count.</Placeholder>
            </div>
            <div className="rounded-lg bg-sand-100 p-6 text-sm text-ink-soft">
              <h3 className="font-sans text-base font-bold text-ink">Session records</h3>
              {past.length ? (
                <p className="mt-2">
                  {past.length} Xcel360 session{past.length === 1 ? "" : "s"} on record
                  {recordedAttendance ? `, with ${recordedAttendance.toLocaleString("en-NG")} recorded live attendances` : ""}.{" "}
                  <Link href="/programs/xcel360#archive-h" className="link">See the archive</Link>.
                </p>
              ) : (
                <Placeholder className="mt-2">Add past sessions (with verified attendance) to show session-level evidence here.</Placeholder>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stories */}
      <section id="stories" className="section bg-sand-50 scroll-mt-20" aria-labelledby="stories-h">
        <div className="container-site">
          <SectionHeading eyebrow="Student stories" title={<span id="stories-h">In their own words</span>} intro="Shared with each student's written permission." />
          {stories.length ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {stories.map((st, i) => (
                <Reveal key={st.id} delay={(i % 2) * 80}>
                  <Testimonial quote={plainText(st.storyContent, 360)} name={st.studentName} detail={st.outcome} imageUrl={st.imageUrl} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Placeholder className="mt-8">Real student success stories with photos, quotes and written consent — add in Admin → Impact Stories.</Placeholder>
          )}
          <Placeholder className="mt-6">
            Stories appear here only after an admin ticks “Verified &amp; consent confirmed” in Admin → Impact Stories. The previous
            site&apos;s sample story (“Fatima A.”) is in the database — tick it only if it is real and consented; otherwise delete it.
          </Placeholder>
        </div>
      </section>

      {/* SDG progress */}
      <section className="section" aria-labelledby="sdg-h">
        <div className="container-site">
          <SectionHeading eyebrow="SDG progress" title={<span id="sdg-h">Progress against the Global Goals</span>} />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { n: 4 as const, status: "Active", body: `Xcel360: ${s["stats.students"]}+ students reached, ${s["stats.scholarships"]}+ scholarships won.`, target: "4.3 / 4.4 — access to tertiary education; skills for employment" },
              { n: 1 as const, status: "In design", body: "Poverty Reduction programme: design and partner search under way. No outcomes reported yet.", target: "1.4 — equal access to economic resources" },
              { n: 13 as const, status: "In design", body: "Climate Action programme: school-partner scoping under way. No outcomes reported yet.", target: "13.3 — climate education and awareness" },
            ].map((r) => (
              <article key={r.n} className="card overflow-hidden">
                <div className="px-6 py-4 text-white" style={{ backgroundColor: SDGS[r.n].color }}>
                  <p className="font-display text-2xl font-semibold">SDG {r.n}</p>
                  <p className="font-semibold">{SDGS[r.n].name}</p>
                </div>
                <div className="p-6">
                  <p className="text-sm font-bold uppercase tracking-wider text-muted">{r.status}</p>
                  <p className="mt-2 text-ink">{r.body}</p>
                  <p className="mt-3 text-sm text-muted">Target: {r.target}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Report */}
      <section className="section !pt-0" aria-labelledby="report-h">
        <div className="container-site">
          <div className="card flex flex-col items-start gap-6 p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-5">
              <FileText size={40} className="shrink-0 text-brand-700" aria-hidden="true" />
              <div>
                <h2 id="report-h" className="text-2xl">Impact report</h2>
                <p className="mt-1 text-ink-soft">Our full annual report, with methodology and financial summary.</p>
              </div>
            </div>
            {s["docs.impactReportUrl"] ? (
              <a href={s["docs.impactReportUrl"]} className="btn btn-brand" target="_blank" rel="noopener noreferrer">
                <Download size={18} aria-hidden="true" /> Download PDF
              </a>
            ) : (
              <Placeholder>Impact / annual report PDF — upload in Admin → Documents and set the link in Admin → Settings.</Placeholder>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        title="Want deeper data for a funding decision?"
        body="We share session-level data, SDG alignment and impact reports with prospective partners."
        primary={{ label: "Request partner data", href: "/partner#enquire" }}
        secondary={{ label: "Transparency", href: "/transparency" }}
      />
    </>
  );
}
