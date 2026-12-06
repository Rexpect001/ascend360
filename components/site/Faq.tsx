import { ChevronDown } from "lucide-react";

/** Accessible accordion using native <details>/<summary> — works without JS. */
export default function Faq({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <ChevronDown
              size={20}
              aria-hidden="true"
              className="shrink-0 text-brand-700 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="pb-5 pr-8 text-ink-soft leading-relaxed">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
