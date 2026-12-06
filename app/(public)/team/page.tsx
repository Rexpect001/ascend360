import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTeam, type TeamItem } from "@/lib/content";
import { findBioMismatches } from "@/lib/team-check";
import { pageMeta } from "@/lib/seo";
import { LinkedInIcon } from "@/components/site/SocialIcons";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import Placeholder from "@/components/site/Placeholder";
import Reveal from "@/components/site/Reveal";
import CtaBand from "@/components/site/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Our team",
  description: "Meet the Board of Trustees and team behind The AJ Foundation and Xcel360.",
  path: "/team",
});

/** Shown only if the database has no team members. No bios are invented. */
const FALLBACK: TeamItem[] = [
  { id: "f1", name: "Johnson Alabi", title: "President & Co-Founder", roleType: "TRUSTEE", bio: null, imageUrl: null, linkedinUrl: null },
  { id: "f2", name: "Co-Founder (name to confirm)", title: "Co-Founder & Director of Programs", roleType: "TRUSTEE", bio: null, imageUrl: null, linkedinUrl: null },
  { id: "f3", name: "Co-Founder (name to confirm)", title: "Co-Founder & Director of Partnerships", roleType: "TRUSTEE", bio: null, imageUrl: null, linkedinUrl: null },
];

const GROUPS = [
  { role: "TRUSTEE", title: "Board of Trustees", intro: "Responsible for governance, strategy and accountability." },
  { role: "STAFF", title: "Team", intro: "Running our programmes day to day." },
  { role: "MENTOR", title: "Mentors", intro: "Professionals volunteering their expertise with our students." },
] as const;

function MemberCard({ m, mismatch }: { m: TeamItem; mismatch?: string[] }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/5] bg-gradient-to-br from-brand-700 to-brand-900 pattern-adire">
        {m.imageUrl ? (
          <Image src={m.imageUrl} alt={`Portrait of ${m.name}`} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-display text-6xl font-semibold text-white/80" aria-hidden="true">
            {m.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl">{m.name}</h3>
        <p className="mt-1 font-semibold text-sun-700">{m.title}</p>
        {m.bio ? <p className="mt-3 text-ink-soft">{m.bio}</p> : <Placeholder className="mt-3">Bio for {m.name} — supply exact text; none has been invented.</Placeholder>}
        {mismatch && (
          <Placeholder className="mt-3">
            This bio mentions {mismatch.join(", ")} — a different team member. Please correct it in Admin → Team.
          </Placeholder>
        )}
        {!m.imageUrl && <Placeholder className="mt-3">Photo of {m.name}.</Placeholder>}
        {m.linkedinUrl && (
          <a href={m.linkedinUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 pt-4 font-semibold text-brand-700 hover:underline">
            <LinkedInIcon /> LinkedIn<span className="sr-only"> profile of {m.name}</span>
          </a>
        )}
      </div>
    </article>
  );
}

export default async function TeamPage() {
  const fromDb = await getTeam();
  const members = fromDb.length ? fromDb : FALLBACK;
  const mismatches = findBioMismatches(members);

  return (
    <>
      <PageHero
        eyebrow="Our team"
        title="The people accountable for our work."
        intro="Our trustees oversee governance and strategy; our team and volunteer mentors deliver the programmes."
      />
      <Placeholder className="container-site mt-8 max-w-[76rem]">
        Team names, roles and bios must match exactly. Please supply corrected full names, titles, bios, photos and LinkedIn
        links for every trustee and team member (see CONTENT-NEEDED.md).
      </Placeholder>
      <div className="section !pt-12">
        <div className="container-site space-y-20">
          {GROUPS.map((g) => {
            const list = members.filter((m) => m.roleType === g.role);
            if (!list.length) return null;
            return (
              <section key={g.role} aria-labelledby={`g-${g.role}`}>
                <SectionHeading title={<span id={`g-${g.role}`}>{g.title}</span>} intro={g.intro} />
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((m, i) => (
                    <Reveal key={m.id} delay={(i % 3) * 70}>
                      <MemberCard m={m} mismatch={mismatches[m.id]} />
                    </Reveal>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      <section className="section bg-sand-100 !py-16">
        <div className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2>Share your expertise</h2>
            <p className="lead mt-2">Mentor a young Nigerian for a few hours a month.</p>
          </div>
          <Link href="/get-involved/mentor" className="btn btn-brand">Apply to mentor <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
      <CtaBand title="Governance you can check." body="See our board list, registration and policies." primary={{ label: "Transparency & governance", href: "/transparency" }} />
    </>
  );
}
