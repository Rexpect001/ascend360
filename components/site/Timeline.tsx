import Reveal from "./Reveal";

export type TimelineItem = { date: string; title: string; body: React.ReactNode; verify?: boolean };

export default function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative border-l-2 border-sand-300 ml-3 space-y-10">
      {items.map((it, i) => (
        <Reveal as="li" key={it.title} delay={i * 60} className="relative pl-8">
          <span
            className="absolute -left-[11px] top-1.5 h-5 w-5 rounded-full border-4 border-white bg-brand-700 shadow-soft"
            aria-hidden="true"
          />
          <p className="text-sm font-bold uppercase tracking-wider text-sun-700">{it.date}</p>
          <h3 className="mt-1 text-xl">{it.title}</h3>
          <div className="mt-2 text-ink-soft">{it.body}</div>
        </Reveal>
      ))}
    </ol>
  );
}
