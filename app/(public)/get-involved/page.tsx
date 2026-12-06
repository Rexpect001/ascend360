import Link from "next/link";
import { ArrowRight, GraduationCap, HandHeart, Lightbulb, Building2, Check } from "lucide-react";
import { PATHS } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import Faq from "@/components/site/Faq";
import SectionHeading from "@/components/site/SectionHeading";
import Reveal from "@/components/site/Reveal";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Get involved",
  description: "Join Xcel360 as a student, volunteer your skills, mentor a young Nigerian, or partner with The AJ Foundation.",
  path: "/get-involved",
});

const cards = [
  { ...PATHS.student, icon: GraduationCap, href: "/get-involved/student", accent: "bg-xcel-600" },
  { ...PATHS.volunteer, icon: HandHeart, href: "/get-involved/volunteer", accent: "bg-sun-500" },
  { ...PATHS.mentor, icon: Lightbulb, href: "/get-involved/mentor", accent: "bg-brand-700" },
  {
    slug: "partner",
    label: "Partner",
    title: "Partner with us",
    pitch: "Fund, sponsor or co-create programmes with measurable SDG outcomes.",
    benefits: ["Impact reports and SDG data", "Co-branding on sessions and events", "Employee volunteering and mentoring"],
    cta: "Explore partnership",
    icon: Building2,
    href: "/partner",
    accent: "bg-ink",
  },
];

export default function GetInvolvedPage() {
  return (
    <>
      <PageHero eyebrow="Get involved" title="There's a place for you in this work." intro="Choose the path that fits you. Each takes only a few minutes to start." />
      <section className="section">
        <div className="container-site grid gap-6 md:grid-cols-2">
          {cards.map((c, i) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.slug} delay={(i % 2) * 80} className="card card-hover relative flex flex-col overflow-hidden">
                <div className={`h-2 ${c.accent}`} aria-hidden="true" />
                <div className="flex flex-1 flex-col p-8">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-sand-100 text-ink"><Icon size={24} aria-hidden="true" /></span>
                    <p className="text-sm font-bold uppercase tracking-wider text-muted">{c.label}</p>
                  </div>
                  <h2 className="mt-5 text-2xl md:text-3xl">
                    <Link href={c.href} className="after:absolute after:inset-0">{c.title}</Link>
                  </h2>
                  <p className="mt-2 text-ink-soft">{c.pitch}</p>
                  <ul className="mt-5 flex-1 space-y-2">
                    {c.benefits.slice(0, 3).map((b) => (
                      <li key={b} className="flex gap-2 text-[0.9375rem]"><Check size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" /> {b}</li>
                    ))}
                  </ul>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-brand-700">{c.cta} <ArrowRight size={18} aria-hidden="true" /></span>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="section bg-sand-50" aria-labelledby="faq-h">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow="FAQ" title={<span id="faq-h">Common questions</span>} />
          <Faq
            items={[
              { q: "Is Xcel360 really free?", a: "Yes — there is no cost to students, ever." },
              { q: "Can I volunteer from outside Nigeria?", a: "Yes. Most volunteer and mentor roles are remote." },
              { q: "How much time does mentoring take?", a: "You choose. Most mentors give a few hours a month; you'll agree a rhythm with your mentee." },
              { q: "Are volunteers and mentors vetted?", a: "Yes. Everyone working with students agrees to our safeguarding policy and code of conduct, and we review every application." },
              { q: "How can my organisation get involved?", a: <>See <Link href="/partner" className="link">Partner with us</Link> for sponsorship options, or <Link href="/contact" className="link">contact us</Link>.</> },
            ]}
          />
        </div>
      </section>
    </>
  );
}
