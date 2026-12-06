import { SDGS } from "@/lib/site";

export default function SdgBadge({ sdg, compact = false }: { sdg: 1 | 4 | 13; compact?: boolean }) {
  const s = SDGS[sdg];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white"
      style={{ backgroundColor: s.color }}
    >
      SDG {s.num}
      {!compact && <span className="font-semibold opacity-95">· {s.name}</span>}
    </span>
  );
}
