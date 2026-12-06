import type { TeamItem } from "@/lib/content";

/**
 * Flags bios that mention a *different* team member's name (the name/bio
 * mismatch reported on the old site). Returns member id → names mentioned.
 */
export function findBioMismatches(members: TeamItem[]): Record<string, string[]> {
  const tokens = members.map((m) => ({
    id: m.id,
    parts: m.name
      .split(/\s+/)
      .map((p) => p.replace(/[^\p{L}'-]/gu, ""))
      .filter((p) => p.length >= 3),
  }));
  const out: Record<string, string[]> = {};
  for (const m of members) {
    if (!m.bio) continue;
    const own = new Set(tokens.find((t) => t.id === m.id)!.parts.map((p) => p.toLowerCase()));
    const hits = new Set<string>();
    for (const other of tokens) {
      if (other.id === m.id) continue;
      for (const p of other.parts) {
        if (own.has(p.toLowerCase())) continue;
        // `p` contains only letters, apostrophes and hyphens (see above), so it is regex-safe.
        if (new RegExp(`(^|[^\\p{L}])${p}([^\\p{L}]|$)`, "iu").test(m.bio)) hits.add(p);
      }
    }
    if (hits.size) out[m.id] = [...hits];
  }
  return out;
}
