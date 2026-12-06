import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PROGRAMS } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import SdgBadge from "@/components/site/SdgBadge";
import StatusBadge from "@/components/site/StatusBadge";
import PhotoSlot from "@/components/site/PhotoSlot";
import Reveal from "@/components/site/Reveal";
import CtaBand from "@/components/site/CtaBand";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Our programs",
  description:
    "Xcel360 (active), Poverty Reduction and Climate Action (launching) — The AJ Foundation's programmes for SDGs 4, 1 and 13 in Nigeria.",
  path: "/programs",
});

export default function ProgramsPage() {
  return (
    <>
      <PageHero
        eyebrow="Programs"
        title="Three programmes. One goal: fair access to opportunity."
        intro="Xcel360 is proven and running. Our poverty-reduction and climate programmes are being designed with communities — and we're looking for founding partners."
      />
      <div className="section">
        <div className="container-site space-y-20 md:space-y-28">
          {PROGRAMS.map((p, i) => {
            const isXcel = p.slug === "xcel360";
            return (
              <Reveal as="section" key={p.slug} id={p.slug} className="grid items-center gap-10 lg:grid-cols-2" aria-labelledby={`${p.slug}-title`}>
                <PhotoSlot
                  src={null}
                  alt={`${p.name} programme`}
                  need={isXcel ? "Xcel360 session or Presentation Day" : `${p.name.toLowerCase()} context photo`}
                  tone={isXcel ? "xcel" : "brand"}
                  className={`aspect-[4/3] rounded-xl ${i % 2 ? "lg:order-2" : ""}`}
                />
                <div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={p.status} />
                    <SdgBadge sdg={p.sdg} />
                  </div>
                  <h2 id={`${p.slug}-title`} className={`mt-5 ${isXcel ? "text-xcel-700" : ""}`}>{p.name}</h2>
                  <p className="mt-2 text-lg font-medium text-ink">{p.tagline}</p>
                  <p className="mt-4 text-ink-soft">{p.summary}</p>
                  <h3 className="mt-6 font-sans text-sm font-bold uppercase tracking-wider text-muted">{p.status === "active" ? "Outcomes" : "Where we are"}</h3>
                  <ul className="mt-3 space-y-2">
                    {p.outcomes.map((o) => (
                      <li key={o} className="flex gap-3">
                        <Check size={20} className="mt-0.5 shrink-0 text-success" aria-hidden="true" /> {o}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={p.href} className={`btn ${isXcel ? "btn-xcel" : "btn-brand"}`}>
                      {isXcel ? "Explore Xcel360" : `About ${p.name}`} <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link href={isXcel ? "/programs/xcel360#register" : "/partner"} className="btn btn-outline">
                      {p.cta}
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
      <CtaBand
        title="Help us launch the next programme."
        body="Founding partners shape the design, the pilot communities and the outcomes we measure."
        primary={{ label: "Partner with us", href: "/partner" }}
        secondary={{ label: "Donate", href: "/donate" }}
      />
    </>
  );
}
