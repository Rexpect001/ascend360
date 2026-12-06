import Counter from "./Counter";
import Reveal from "./Reveal";
import type { Settings } from "@/lib/site";

/** Headline impact numbers — every value comes from settings (single source of truth). */
export default function StatsStrip({ s, onDark = false }: { s: Settings; onDark?: boolean }) {
  const stats = [
    { value: s["stats.students"], suffix: "+", label: "Students reached", sub: "through Xcel360 sessions" },
    { value: s["stats.scholarships"], suffix: "+", label: "Scholarships won", sub: "incl. Mastercard Foundation" },
    { value: s["stats.states"], suffix: "", label: "States reached", sub: "every state in Nigeria" },
    { value: s["stats.partners"], suffix: "", label: "Partner organisations", sub: "funders & collaborators" },
  ].filter((x) => !!x.value);

  return (
    <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-lg ${onDark ? "bg-white/15" : "bg-line"} ${stats.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {stats.map((st, i) => (
        <Reveal key={st.label} delay={i * 80} className={`${onDark ? "bg-brand-800" : "bg-white"} p-6 md:p-8`}>
          <dt className="sr-only">{st.label}</dt>
          <dd>
            <Counter
              value={Number(st.value)}
              suffix={st.suffix}
              className={`block font-display text-4xl md:text-5xl font-semibold tracking-tight ${onDark ? "text-white" : "text-brand-700"}`}
            />
            <span className={`mt-2 block font-semibold ${onDark ? "text-white" : "text-ink"}`} aria-hidden="true">
              {st.label}
            </span>
            <span className={`block text-sm ${onDark ? "text-brand-200" : "text-muted"}`}>{st.sub}</span>
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
