import Link from "next/link";
import { ArrowRight, Mic, Smartphone, Users, Trophy, Sparkles, GraduationCap } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { getPastSessions, getUpcomingSessions } from "@/lib/content";
import { JsonLd, pageMeta } from "@/lib/seo";
import { ORG, SITE_URL } from "@/lib/site";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import SessionCard from "@/components/site/SessionCard";
import ApplicationForm from "@/components/forms/ApplicationForm";
import Placeholder from "@/components/site/Placeholder";
import PhotoSlot from "@/components/site/PhotoSlot";
import Faq from "@/components/site/Faq";
import Reveal from "@/components/site/Reveal";
import SdgBadge from "@/components/site/SdgBadge";
import Counter from "@/components/site/Counter";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Xcel360 — free sessions on scholarships, AI & careers",
  description:
    "Xcel360 is The AJ Foundation's free virtual programme on X (Twitter) Spaces: scholarships, AI skills and career development for young Nigerians. 500+ students reached in all 36 states.",
  path: "/programs/xcel360",
});

const topics = [
  "Finding and winning international scholarships",
  "Writing strong personal statements and essays",
  "AI tools for study, research and work",
  "LinkedIn and professional networking",
  "University application strategy",
  "Career pathways in tech, health, law and more",
];

export default async function Xcel360Page() {
  const [s, upcoming, past] = await Promise.all([getSettings(), getUpcomingSessions(6), getPastSessions(24)]);
  const fallbackReg = s["xcel.registrationUrl"];

  const events = upcoming.map((ev) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: `Xcel360: ${ev.title}`,
    startDate: new Date(ev.startsAt).toISOString(),
    endDate: new Date(new Date(ev.startsAt).getTime() + ev.durationMins * 60000).toISOString(),
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "VirtualLocation", url: ev.registrationUrl || `${SITE_URL}/programs/xcel360#register` },
    description: ev.description || "Free Xcel360 session for young Nigerians.",
    isAccessibleForFree: true,
    organizer: { "@type": "NGO", name: ORG.brand, url: SITE_URL },
    ...(ev.imageUrl ? { image: [ev.imageUrl] } : {}),
  }));

  return (
    <>
      {events.map((e, i) => <JsonLd key={i} data={e} />)}

      <PageHero
        tone="xcel"
        eyebrow="Flagship programme · Free"
        title={
          <>
            Xcel<span className="text-sun-400">360</span>
          </>
        }
        intro="Live sessions on X (Twitter) Spaces that give any young Nigerian with a phone the information, AI skills and mentors to compete for scholarships and great careers."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#register" className="btn btn-primary">Register for the next session <ArrowRight size={18} aria-hidden="true" /></a>
          <a href="#sessions" className="btn btn-on-dark">See upcoming sessions</a>
        </div>
        <div className="mt-8"><SdgBadge sdg={4} /></div>
      </PageHero>

      {/* Numbers */}
      <section className="border-b border-line bg-white">
        <dl className="container-site grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
          {[
            { v: s["stats.students"], suf: "+", l: "students reached" },
            { v: s["stats.states"], suf: "", l: "states" },
            { v: s["stats.scholarships"], suf: "+", l: "scholarships won" },
            { v: "0", suf: "", l: "cost to students (₦)" },
          ].filter((x) => x.v !== null).map((x) => (
            <div key={x.l}>
              <dt className="sr-only">{x.l}</dt>
              <dd>
                <Counter value={Number(x.v)} suffix={x.suf} className="block font-display text-4xl font-semibold text-xcel-700" />
                <span className="text-muted" aria-hidden="true">{x.l}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* What it is / format */}
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="How it works"
              title="Expert knowledge, delivered where students already are."
              intro="No laptop, data-heavy video or fees. Xcel360 runs as live audio sessions on X Spaces — light on data and easy to join from anywhere in Nigeria."
            />
            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {[
                { icon: Mic, t: "Live audio sessions", b: "Hosted on X (Twitter) Spaces with speakers, scholars and professionals." },
                { icon: Smartphone, t: "Phone-first", b: "Join from any smartphone. Audio uses far less data than video." },
                { icon: Users, t: "Ask questions live", b: "Students request the mic and get answers in real time." },
                { icon: Sparkles, t: "Practical takeaways", b: "Resources and next steps shared after each session." },
              ].map(({ icon: Icon, t, b }) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-xcel-50 text-xcel-700"><Icon size={22} aria-hidden="true" /></span>
                  <span>
                    <span className="block font-semibold text-ink">{t}</span>
                    <span className="block text-ink-soft">{b}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Placeholder className="mt-6">Confirm session frequency and typical length (previous site said “every 2–3 months” and “2.5 hours”).</Placeholder>
          </div>
          <div className="rounded-xl bg-xcel-50 p-8">
            <h3 className="flex items-center gap-2 text-xl text-xcel-900"><GraduationCap size={22} aria-hidden="true" /> Topics we cover</h3>
            <ul className="mt-5 space-y-3">
              {topics.map((t) => (
                <li key={t} className="flex gap-3 border-b border-xcel-100 pb-3 last:border-0 text-ink">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sun-500" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Upcoming */}
      <section id="sessions" className="section bg-sand-50 scroll-mt-20" aria-labelledby="upcoming-h">
        <div className="container-site">
          <SectionHeading eyebrow="Upcoming" title={<span id="upcoming-h">Upcoming sessions</span>} />
          {upcoming.length ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((ev) => (
                <SessionCard key={ev.id} session={ev} fallbackRegistration={fallbackReg} />
              ))}
            </div>
          ) : (
            <div className="mt-8 card p-8">
              <p className="text-lg text-ink">The next session date will be announced soon.</p>
              <p className="mt-2 text-ink-soft">Register below and we&apos;ll email you the date and link as soon as it&apos;s confirmed.</p>
              <Placeholder className="mt-4">Add upcoming sessions in Admin → Xcel360 Sessions (date, title, registration link).</Placeholder>
            </div>
          )}
        </div>
      </section>

      {/* Register */}
      <section id="register" className="section scroll-mt-20" aria-labelledby="register-h">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="eyebrow mb-4">Free registration</p>
            <h2 id="register-h">Save your seat</h2>
            <p className="lead mt-4">
              Tell us a little about yourself and we&apos;ll send you session reminders and links. It takes about a minute.
            </p>
            <ul className="mt-6 space-y-2 text-ink-soft">
              <li>✓ Always free</li>
              <li>✓ Open to students and young people anywhere in Nigeria — and Nigerians abroad</li>
              <li>✓ We never share your details</li>
            </ul>
            {fallbackReg && /^https?:/.test(fallbackReg) && (
              <p className="mt-6 text-sm text-muted">
                Prefer the external form? <a href={fallbackReg} className="link" target="_blank" rel="noopener noreferrer">Register here</a>.
              </p>
            )}
          </div>
          <ApplicationForm type="student" />
        </div>
      </section>

      {/* Presentation Day */}
      <section className="section on-dark bg-xcel-900 pattern-adire" aria-labelledby="apd">
        <div className="container-site grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow mb-4">Annual highlight</p>
            <h2 id="apd" className="flex items-center gap-3 text-white"><Trophy className="text-sun-400" aria-hidden="true" /> Annual Presentation Day</h2>
            <p className="lead mt-5">
              Once a year, Xcel360 students present their projects, ideas and achievements to mentors, partners and peers —
              and celebrate the scholarships won by our community.
            </p>
            {s["xcel.presentationDay"] ? (
              <p className="mt-6 rounded-md bg-white/10 p-4 font-semibold text-white">Next Presentation Day: {s["xcel.presentationDay"]}</p>
            ) : (
              <Placeholder className="mt-6">Next Presentation Day date/venue, plus what students receive (referrals, mentorship) — add in Admin → Settings.</Placeholder>
            )}
            <Link href="/partner" className="btn btn-primary mt-8">Sponsor Presentation Day</Link>
          </div>
          <PhotoSlot src={null} alt="Students presenting at Xcel360 Annual Presentation Day" need="Presentation Day photo" tone="xcel" className="aspect-[4/3] rounded-xl" />
        </div>
      </section>

      {/* Archive */}
      <section className="section" aria-labelledby="archive-h">
        <div className="container-site">
          <SectionHeading eyebrow="Archive" title={<span id="archive-h">Past sessions</span>} intro="Missed one? Many sessions have recordings on X." />
          {past.length ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {past.map((ev, i) => (
                <Reveal key={ev.id} delay={(i % 3) * 60}>
                  <SessionCard session={ev} fallbackRegistration={null} variant="past" />
                </Reveal>
              ))}
            </div>
          ) : (
            <Placeholder className="mt-8">Past session archive — add each past session (date, topic, speakers, verified attendance, recording link) in Admin → Xcel360 Sessions.</Placeholder>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-sand-50" aria-labelledby="faq-h">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow="FAQ" title={<span id="faq-h">Questions students ask</span>} />
          <Faq
            items={[
              { q: "Does it cost anything?", a: "No. Xcel360 is completely free for students." },
              { q: "Who can join?", a: "Secondary-school students, undergraduates, graduates and young professionals in Nigeria — and Nigerians abroad. Sessions are online, so you can join from anywhere." },
              { q: "What do I need?", a: "A smartphone with the X (Twitter) app and a data connection. Audio sessions use much less data than video." },
              { q: "I don't have an X account. Can I still listen?", a: "You'll need a free X account to join a Space. Register with us anyway and we'll share resources and recordings by email." },
              { q: "How do I get a mentor?", a: <>Register for sessions and tick “A mentor” on the form. Professionals who want to give back can <Link href="/get-involved/mentor" className="link">apply to mentor</Link>.</> },
            ]}
          />
        </div>
      </section>
    </>
  );
}
