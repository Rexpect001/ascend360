import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ORG, OBJECTIVES, PROBLEM_STATS, SDGS } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import Timeline from "@/components/site/Timeline";
import Reveal from "@/components/site/Reveal";
import SdgBadge from "@/components/site/SdgBadge";
import Placeholder from "@/components/site/Placeholder";
import PhotoSlot from "@/components/site/PhotoSlot";
import CtaBand from "@/components/site/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "About us",
  description:
    "Founded in 2022 and formally registered in 2024, The AJ Foundation (Alabi Johnson Humanitarian Foundation) works for education access, poverty reduction and climate action in Nigeria.",
  path: "/about",
});

export default async function AboutPage() {
  const s = await getSettings();
  const students = s["stats.students"];
  const scholarships = s["stats.scholarships"];

  return (
    <>
      <PageHero
        eyebrow="About us"
        title="We exist so that where you're born doesn't decide how far you go."
        intro={`${ORG.brand} is the operating name of the ${ORG.legalName}, a registered Nigerian non-profit working for education access, poverty reduction and climate action.`}
      />

      {/* Story */}
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div className="max-w-2xl space-y-5 text-lg">
            <p className="eyebrow">Our story</p>
            <h2>It started with a simple observation.</h2>
            <p>
              Brilliant young Nigerians were missing out on scholarships and opportunities — not for lack of ability, but
              because nobody had told them the opportunities existed, or how to compete for them.
            </p>
            <p>
              In {ORG.foundedYear}, Johnson Alabi and his co-founders began running free sessions on X (Twitter) Spaces,
              sharing what they knew about scholarships, AI tools and career-building with anyone who had a phone. Those
              sessions became <Link href="/programs/xcel360" className="link">Xcel360</Link>.
            </p>
            <p>
              The organisation was formally registered in {ORG.registeredYear}. Since then Xcel360 has reached{" "}
              <strong>{students}+ students across all {s["stats.states"]} states</strong>, and our students have won{" "}
              <strong>{scholarships}+ scholarships</strong>, including the Mastercard Foundation Scholars Program.
            </p>
            <p>
              We were previously known as <em>{ORG.formerName}</em>. In 2026 we adopted the name {ORG.brand} so that our
              public brand matches our registered name — one identity for students, partners and funders.
            </p>
            <Placeholder>
              Founder story details: what prompted the first session, first session date and attendance, first scholarship win.
              Please supply verified facts — the previous site&apos;s claims (e.g. “80 students at the first session”,
              “attendance doubles each session”) have been removed until confirmed.
            </Placeholder>
          </div>
          <Reveal>
            <PhotoSlot src={null} alt="The founders of The AJ Foundation" need="founders together (landscape or portrait)" className="aspect-[4/5] rounded-xl" />
          </Reveal>
        </div>
      </section>

      {/* Mission / vision / values */}
      <section className="section bg-sand-100" aria-labelledby="mvv">
        <div className="container-site">
          <h2 id="mvv" className="sr-only">Mission, vision and values</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Reveal className="card p-8">
              <p className="eyebrow mb-3">Mission</p>
              <p className="font-display text-xl leading-snug text-ink">{ORG.mission}</p>
            </Reveal>
            <Reveal delay={80} className="card p-8">
              <p className="eyebrow mb-3">Vision</p>
              <p className="font-display text-xl leading-snug text-ink">{ORG.vision}</p>
            </Reveal>
            <Reveal delay={160} className="card p-8">
              <p className="eyebrow mb-3">Values</p>
              <ul className="space-y-2">
                {ORG.values.map((v) => (
                  <li key={v} className="flex items-center gap-3 font-display text-xl text-ink">
                    <Check size={20} className="text-sun-600" aria-hidden="true" /> {v}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="section on-dark bg-brand-900 pattern-adire" aria-labelledby="problem">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow mb-4">The problem</p>
            <h2 id="problem" className="text-white">Opportunity in Nigeria is unevenly shared.</h2>
            <p className="lead mt-5">
              Millions of young people are out of school, and many of those in school never hear about the scholarships,
              tools and networks that could change their path. Information is the cheapest barrier to remove — so that&apos;s
              where we start.
            </p>
          </div>
          <div>
            <dl className="grid gap-4 sm:grid-cols-2">
              {PROBLEM_STATS.map((st) => (
                <div key={st.label} className="rounded-lg bg-white/10 p-6">
                  <dt className="sr-only">{st.label}</dt>
                  <dd>
                    <span className="block font-display text-5xl font-semibold text-sun-400">{st.figure}</span>
                    <span className="mt-2 block text-white">{st.label}</span>
                    <a href={st.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-brand-200 underline underline-offset-2">
                      Source: {st.source}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            {PROBLEM_STATS.some((p) => !p.verified) && (
              <Placeholder className="mt-4">Confirm these figures against the latest UNICEF/UNESCO data (edit PROBLEM_STATS in lib/site.ts).</Placeholder>
            )}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section" aria-labelledby="journey">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="Our journey" title={<span id="journey">From a phone and an idea to a registered foundation</span>} />
          <div>
            <Timeline
              items={[
                { date: String(ORG.foundedYear), title: "Founded", body: "Johnson Alabi and co-founders start free information sessions for students on X (Twitter) Spaces — the beginning of Xcel360." },
                { date: String(ORG.registeredYear), title: "Formally registered", body: `Registered with the Corporate Affairs Commission as the ${ORG.legalName}.` },
                { date: "To date", title: `${students}+ students · ${scholarships}+ scholarships`, body: `Xcel360 has reached students in all ${s["stats.states"]} states; alumni have won scholarships including the Mastercard Foundation Scholars Program.` },
                { date: "2026", title: `${ORG.formerName} becomes ${ORG.brand}`, body: "One name for our brand and our registration — and the launch of our poverty-reduction and climate programmes in design." },
              ]}
            />
            <Placeholder className="mt-8">Additional dated milestones (first session, first scholarship win, first Annual Presentation Day, key partnerships).</Placeholder>
          </div>
        </div>
      </section>

      {/* Strategic objectives + SDG mapping */}
      <section className="section bg-sand-50" aria-labelledby="objectives">
        <div className="container-site">
          <SectionHeading
            eyebrow="Strategy"
            title={<span id="objectives">Nine strategic objectives</span>}
            intro="Each objective maps to the Sustainable Development Goal it advances."
          />
          <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {OBJECTIVES.map((o, i) => (
              <Reveal as="li" key={o.title} delay={(i % 3) * 60} className="card flex gap-4 p-6">
                <span className="font-display text-3xl font-semibold text-sand-300" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg">{o.title}</h3>
                  <p className="mt-1 text-ink-soft">{o.body}</p>
                  <div className="mt-3">
                    <SdgBadge sdg={o.sdg} compact />
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
          <Placeholder className="mt-6">Confirm the wording of the nine objectives (carried over from the previous site).</Placeholder>

          <div className="mt-16 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <caption className="mb-4 text-left font-display text-2xl font-semibold text-ink">SDG mapping</caption>
              <thead>
                <tr className="border-b-2 border-ink/80 text-sm uppercase tracking-wider text-muted">
                  <th scope="col" className="py-3 pr-4">Goal</th>
                  <th scope="col" className="py-3 pr-4">Our programme</th>
                  <th scope="col" className="py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { n: 4 as const, prog: "Xcel360", status: "Active" },
                  { n: 1 as const, prog: "Poverty Reduction", status: "In design — seeking partners" },
                  { n: 13 as const, prog: "Climate Action", status: "In design — seeking partners" },
                ].map((r) => (
                  <tr key={r.n} className="border-b border-line">
                    <td className="py-4 pr-4"><span className="font-semibold" style={{ color: SDGS[r.n].color }}>SDG {r.n}</span> · {SDGS[r.n].name}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{r.prog}</td>
                    <td className="py-4">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section !py-16">
        <div className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2>Meet the people behind the work</h2>
            <p className="lead mt-2">Our Board of Trustees and team.</p>
          </div>
          <Link href="/team" className="btn btn-brand">Meet the team <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <CtaBand
        title="Accountability matters to us."
        body="See our registration, governance documents, policies and reports."
        primary={{ label: "Transparency & governance", href: "/transparency" }}
        secondary={{ label: "Partner with us", href: "/partner" }}
      />
    </>
  );
}
