import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { PROGRAMS, SDGS } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import SdgBadge from "@/components/site/SdgBadge";
import StatusBadge from "@/components/site/StatusBadge";
import Placeholder from "@/components/site/Placeholder";
import NewsletterForm from "@/components/site/NewsletterForm";

type Props = { params: Promise<{ slug: string }> };

const launching = PROGRAMS.filter((p) => p.status === "launching");

export const dynamic = "force-dynamic";

const DETAIL: Record<string, { why: string; approach: string[]; partnerAsks: string[] }> = {
  "poverty-reduction": {
    why: "Education opens doors, but many young people can't walk through them while their families struggle to meet basic needs. Practical skills and a first step into decent work can break that cycle.",
    approach: [
      "Practical, market-relevant skills training for young people and caregivers",
      "Financial literacy and enterprise basics",
      "Pathways into internships, apprenticeships and jobs through employer partners",
      "Clear outcome measurement from day one",
    ],
    partnerAsks: ["Pilot funding", "Employer and training partners", "Monitoring & evaluation expertise"],
  },
  "climate-action": {
    why: "Young Nigerians will live with the consequences of climate change for decades. Climate literacy — and the confidence to act locally — is a skill for the future.",
    approach: [
      "Climate-literacy sessions for secondary schools, building on the Xcel360 model",
      "Student-led environmental projects in their own communities",
      "Links to climate scholarships, fellowships and green careers",
      "Partnerships with schools and local government",
    ],
    partnerAsks: ["Pilot funding", "School and community partners", "Climate educators and mentors"],
  },
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = launching.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta({ title: `${p.name} programme`, description: `${p.summary} SDG ${p.sdg}: ${SDGS[p.sdg].name}.`, path: `/programs/${p.slug}` });
}

export default async function LaunchingProgramPage({ params }: Props) {
  const { slug } = await params;
  const p = launching.find((x) => x.slug === slug);
  if (!p) notFound();
  const d = DETAIL[p.slug];

  return (
    <>
      <PageHero eyebrow={`Programs · SDG ${p.sdg}`} title={p.name} intro={p.summary} tone="dark">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={p.status} />
          <SdgBadge sdg={p.sdg} />
        </div>
      </PageHero>
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-10">
            <div>
              <h2>Why it matters</h2>
              <p className="lead mt-4">{d.why}</p>
            </div>
            <div>
              <h2>Our planned approach</h2>
              <ul className="mt-5 space-y-3">
                {d.approach.map((a) => (
                  <li key={a} className="flex gap-3">
                    <Check size={20} className="mt-1 shrink-0 text-success" aria-hidden="true" /> {a}
                  </li>
                ))}
              </ul>
              <Placeholder className="mt-6">
                Programme design detail: target communities, pilot size, timeline, budget and the indicators you will report on.
              </Placeholder>
            </div>
            <div className="rounded-lg border-l-4 border-sun-500 bg-sun-50 p-6">
              <h2 className="text-xl">Status: launching</h2>
              <p className="mt-2">
                This programme is in design. We will only report outcomes once the pilot is running — no projections are
                presented as results.
              </p>
            </div>
          </div>
          <aside className="space-y-6">
            <div className="card p-7">
              <h2 className="text-xl">Become a founding partner</h2>
              <p className="mt-2 text-ink-soft">We&apos;re looking for:</p>
              <ul className="mt-3 list-disc space-y-1 pl-5">
                {d.partnerAsks.map((a) => <li key={a}>{a}</li>)}
              </ul>
              <Link href="/partner" className="btn btn-brand mt-6 w-full">
                Partner on this programme <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="card p-7">
              <h2 className="text-xl">Get launch updates</h2>
              <p className="mb-4 mt-2 text-ink-soft">Be the first to hear when we open the pilot.</p>
              <NewsletterForm compact />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
