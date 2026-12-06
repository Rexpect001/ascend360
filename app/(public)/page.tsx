import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { ORG, PROGRAMS, SDGS } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { getLatestPosts, getPartners, getStories, getUpcomingSessions, plainText } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import StatsStrip from "@/components/site/StatsStrip";
import ProgramCard from "@/components/site/ProgramCard";
import PartnerLogos from "@/components/site/PartnerLogos";
import SectionHeading from "@/components/site/SectionHeading";
import Reveal from "@/components/site/Reveal";
import PhotoSlot from "@/components/site/PhotoSlot";
import Placeholder from "@/components/site/Placeholder";
import Testimonial from "@/components/site/Testimonial";
import NewsCard from "@/components/site/NewsCard";
import CtaBand from "@/components/site/CtaBand";
import Countdown from "@/components/site/Countdown";
import { formatSessionDate } from "@/components/site/SessionCard";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Opening doors to global opportunity for young Nigerians",
  description:
    "The AJ Foundation helps young Nigerians win scholarships, build AI and career skills and find mentors — free, through our Xcel360 sessions on X Spaces. 500+ students reached across all 36 states.",
  path: "/",
});

export default async function HomePage() {
  const [s, stories, sessions, partners, posts] = await Promise.all([
    getSettings(),
    getStories(),
    getUpcomingSessions(1),
    getPartners(),
    getLatestPosts(3),
  ]);
  const featured = s["home.featuredStoryId"] ? stories.find((st) => st.id === s["home.featuredStoryId"]) : undefined;
  const next = sessions[0];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-sand-100 pattern-sand">
        <div className="container-site grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <p className="eyebrow mb-5">Registered Nigerian NGO · Since {ORG.foundedYear}</p>
            <h1 className="display">
              Talent is everywhere in Nigeria. <span className="text-brand-700">Opportunity should be too.</span>
            </h1>
            <p className="lead mt-6 max-w-xl">
              {ORG.brand} gives young Nigerians the information, skills and mentors to win scholarships and build careers —
              free, from any phone, in every state.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/programs/xcel360#register" className="btn btn-primary">
                Register for Xcel360 <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/partner" className="btn btn-outline">
                Partner with us
              </Link>
            </div>
          </div>
          <PhotoSlot
            priority
            src={null}
            alt="Xcel360 students during a session"
            need="Xcel360 students (real, with consent), landscape 1600×1200"
            className="aspect-[4/3] rounded-xl shadow-lift"
          />
        </div>
      </section>

      {/* ── Impact strip ─────────────────────────────────────────────────── */}
      <section className="section !pt-14" aria-labelledby="impact-heading">
        <div className="container-site">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeading eyebrow="Our impact so far" title={<span id="impact-heading">Small team. Nationwide reach.</span>} />
            <Link href="/impact" className="link shrink-0">See the evidence</Link>
          </div>
          <StatsStrip s={s} />
          {!s["stats.partners"] && (
            <Placeholder className="mt-4">Number of partner organisations — add in Admin → Settings to show a fourth stat.</Placeholder>
          )}
        </div>
      </section>

      {/* ── Featured story ───────────────────────────────────────────────── */}
      <section className="section bg-sand-50 !pt-0 md:!pt-0" aria-labelledby="story-heading">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <PhotoSlot
              src={featured?.imageUrl}
              alt={featured ? `${featured.studentName}` : "Featured student"}
              need="portrait of the featured student (with written consent)"
              className="aspect-[4/5] max-h-[560px] rounded-xl"
              tone="sun"
            />
          </Reveal>
          <Reveal delay={100}>
            <p className="eyebrow mb-4">Student story</p>
            <h2 id="story-heading">{featured ? featured.storyTitle : "One session can change a life."}</h2>
            <div className="mt-6">
              {featured ? (
                <Testimonial quote={plainText(featured.storyContent, 320)} name={featured.studentName} detail={featured.outcome} />
              ) : (
                <Placeholder>
                  A real, consented student success story. Add it in Admin → Impact Stories, publish it, then paste its ID into
                  Admin → Settings → “Featured impact story ID”.
                </Placeholder>
              )}
            </div>
            <Link href="/impact#stories" className="link mt-6 inline-block">Read more student stories</Link>
          </Reveal>
        </div>
      </section>

      {/* ── Next session ─────────────────────────────────────────────────── */}
      <section className="on-dark bg-xcel-900 pattern-adire" aria-labelledby="next-session">
        <div className="container-site grid items-center gap-8 py-14 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow mb-3">Xcel360 · Next live session</p>
            {next ? (
              <>
                <h2 id="next-session" className="text-white">{next.title}</h2>
                <p className="mt-3 flex items-center gap-2 text-xcel-100">
                  <CalendarDays size={18} aria-hidden="true" /> {formatSessionDate(new Date(next.startsAt))} · {next.platform}
                </p>
              </>
            ) : (
              <>
                <h2 id="next-session" className="text-white">The next session is being planned.</h2>
                <p className="mt-3 text-xcel-100">Subscribe below and we&apos;ll tell you the date as soon as it&apos;s set.</p>
              </>
            )}
          </div>
          <div className="flex flex-col gap-4 md:items-end">
            {next && <Countdown to={new Date(next.startsAt).toISOString()} onDark />}
            <Link href="/programs/xcel360#register" className="btn btn-primary">
              {next ? "Save my seat" : "Register your interest"} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Programs ─────────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="programs-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="What we do"
            title={<span id="programs-heading">One proven programme. Two more on the way.</span>}
            intro="Xcel360 is running today. Our poverty-reduction and climate programmes are in design — and looking for founding partners."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PROGRAMS.map((p, i) => (
              <Reveal key={p.slug} delay={i * 80}>
                <ProgramCard program={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SDG alignment ────────────────────────────────────────────────── */}
      <section className="section bg-sand-100 !py-16" aria-labelledby="sdg-heading">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <SectionHeading
            eyebrow="Global goals, local action"
            title={<span id="sdg-heading">Aligned with the UN Sustainable Development Goals</span>}
          />
          <ul className="grid gap-4 sm:grid-cols-3">
            {([4, 1, 13] as const).map((n) => (
              <li key={n} className="overflow-hidden rounded-lg bg-white shadow-soft">
                <div className="px-5 py-4 text-white" style={{ backgroundColor: SDGS[n].color }}>
                  <p className="font-display text-3xl font-semibold">SDG {n}</p>
                  <p className="font-semibold">{SDGS[n].name}</p>
                </div>
                <p className="px-5 py-4 text-sm text-ink-soft">
                  {n === 4 ? "Active through Xcel360." : n === 1 ? "Poverty Reduction programme in design." : "Climate Action programme in design."}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Partners ─────────────────────────────────────────────────────── */}
      <section className="section !py-16" aria-labelledby="partners-heading">
        <div className="container-site">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeading eyebrow="In good company" title={<span id="partners-heading">Partners &amp; supporters</span>} />
            <Link href="/partner" className="link shrink-0">Become a partner</Link>
          </div>
          <PartnerLogos partners={partners} />
        </div>
      </section>

      {/* ── News ─────────────────────────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="section bg-sand-50 !py-16" aria-labelledby="news-heading">
          <div className="container-site">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading eyebrow="Latest" title={<span id="news-heading">News &amp; stories</span>} />
              <Link href="/news" className="link shrink-0">All news</Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((p) => (
                <NewsCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        title="Help the next student find their door."
        body="Every naira and every hour goes into free sessions, mentorship and scholarship support for young Nigerians."
        primary={{ label: "Donate", href: "/donate" }}
        secondary={{ label: "Get involved", href: "/get-involved" }}
      />
    </>
  );
}
