import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SdgBadge from "./SdgBadge";
import StatusBadge from "./StatusBadge";
import type { Program } from "@/lib/site";

export default function ProgramCard({ program }: { program: Program }) {
  const isXcel = program.slug === "xcel360";
  return (
    <article className={`card card-hover relative flex h-full flex-col overflow-hidden ${isXcel ? "border-xcel-100" : ""}`}>
      <div className={`h-2 ${isXcel ? "bg-xcel-600" : program.sdg === 1 ? "bg-sdg1" : "bg-sdg13"}`} aria-hidden="true" />
      <div className="flex flex-1 flex-col p-7">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={program.status} />
          <SdgBadge sdg={program.sdg} />
        </div>
        <h3 className="mt-5 text-2xl">
          <Link href={program.href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {isXcel ? (
              <span className="text-xcel-700">
                Xcel<span className="text-sun-600">360</span>
              </span>
            ) : (
              program.name
            )}
          </Link>
        </h3>
        <p className="mt-2 font-medium text-ink">{program.tagline}</p>
        <p className="mt-3 flex-1 text-ink-soft">{program.summary}</p>
        <span className={`mt-6 inline-flex items-center gap-1.5 font-semibold ${isXcel ? "text-xcel-700" : "text-brand-700"}`}>
          {isXcel ? "Explore Xcel360" : "Learn more"} <ArrowRight size={18} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
