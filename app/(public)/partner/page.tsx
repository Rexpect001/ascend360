import { BarChart3, FileCheck2, Megaphone, Users, Check } from "lucide-react";
import { PARTNER_TIERS } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { getPartners } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import StatsStrip from "@/components/site/StatsStrip";
import PartnerLogos from "@/components/site/PartnerLogos";
import ApplicationForm from "@/components/forms/ApplicationForm";
import Placeholder from "@/components/site/Placeholder";
import Reveal from "@/components/site/Reveal";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Partner with us",
  description:
    "Sponsor Xcel360, fund a programme or become a founding partner of our Poverty Reduction and Climate Action programmes. Impact reports, SDG data and co-branding for partners.",
  path: "/partner",
});

export default async function PartnerPage() {
  const [s, partners] = await Promise.all([getSettings(), getPartners()]);
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Partner with us"
        title="Invest in a proven, low-cost model for reaching young Nigerians."
        intro="Xcel360 reaches students in every state for a fraction of the cost of in-person programmes. Partner with us to scale it — and to launch what comes next."
      >
        <a href="#enquire" className="btn btn-primary">Start a conversation</a>
      </PageHero>

      <section className="section !pb-10">
        <div className="container-site"><StatsStrip s={s} /></div>
      </section>

      <section className="section !pt-10" aria-labelledby="what-h">
        <div className="container-site">
          <SectionHeading eyebrow="What partners get" title={<span id="what-h">Accountability built in</span>} />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: BarChart3, t: "Impact reports", b: "Regular reports on reach, engagement and outcomes — not just activity." },
              { icon: FileCheck2, t: "SDG-aligned data", b: "Results mapped to SDG targets 4.3, 4.4, 1.4 and 13.3 for your ESG reporting." },
              { icon: Megaphone, t: "Co-branding", b: "Visibility on sessions, events and channels followed by students nationwide." },
              { icon: Users, t: "Employee engagement", b: "Meaningful mentoring and speaking opportunities for your staff." },
            ].map(({ icon: Icon, t, b }, i) => (
              <Reveal as="li" key={t} delay={i * 60} className="card p-6">
                <Icon size={28} className="text-brand-700" aria-hidden="true" />
                <h3 className="mt-4 text-lg">{t}</h3>
                <p className="mt-2 text-ink-soft">{b}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-sand-100" aria-labelledby="tiers-h">
        <div className="container-site">
          <SectionHeading eyebrow="Ways to partner" title={<span id="tiers-h">Sponsorship tiers</span>} intro="Every partnership is tailored. These tiers are a starting point." />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {PARTNER_TIERS.map((t) => (
              <article key={t.name} className={`card flex flex-col p-8 ${"featured" in t && t.featured ? "ring-2 ring-sun-500" : ""}`}>
                {"featured" in t && t.featured && <p className="mb-3 inline-block self-start rounded-full bg-sun-100 px-3 py-1 text-xs font-bold text-sun-700">Most requested</p>}
                <h3 className="text-2xl">{t.name}</h3>
                <p className="mt-1 text-ink-soft">{t.for}</p>
                <p className="mt-5 font-display text-3xl font-semibold text-brand-700">
                  {t.amount ?? <Placeholder inline>amount</Placeholder>}
                </p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {t.gets.map((g) => (
                    <li key={g} className="flex gap-2.5"><Check size={18} className="mt-1 shrink-0 text-success" aria-hidden="true" /> {g}</li>
                  ))}
                </ul>
                <a href="#enquire" className="btn btn-outline mt-8">Enquire</a>
              </article>
            ))}
          </div>
          <Placeholder className="mt-6">Confirm tier names, benefits and amounts (edit PARTNER_TIERS in lib/site.ts).</Placeholder>
        </div>
      </section>

      <section className="section" aria-labelledby="current-h">
        <div className="container-site">
          <SectionHeading eyebrow="Current partners" title={<span id="current-h">Who we work with</span>} />
          <div className="mt-8"><PartnerLogos partners={partners} /></div>
          <p className="mt-8 text-ink-soft">
            Doing due diligence? Our registration, governance documents and reports are on the{" "}
            <Link href="/transparency" className="link">Transparency page</Link>.
          </p>
        </div>
      </section>

      <section id="enquire" className="section bg-sand-50 scroll-mt-20" aria-labelledby="enq-h">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow mb-4">Partnership enquiry</p>
            <h2 id="enq-h">Let&apos;s talk</h2>
            <p className="lead mt-4">Tell us about your goals. We&apos;ll reply {s["contact.responseTime"]} and can share a partnership pack with programme data.</p>
          </div>
          <ApplicationForm type="partner" />
        </div>
      </section>
    </>
  );
}
