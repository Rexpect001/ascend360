import type { TeamItem } from "@/lib/content";

const nameParts = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}'-]/gu, ""))
    .filter((p) => p.length >= 3);

// Parts contain only letters, apostrophes and hyphens, so they are regex-safe.
const mentions = (text: string, word: string) => new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, "iu").test(text);

/**
 * Consistency checks for team bios (the old site's bios described different
 * people than their cards). Returns member id → human-readable problems.
 */
export function findBioMismatches(members: TeamItem[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const m of members) {
    if (!m.bio) continue;
    const problems: string[] = [];
    const own = nameParts(m.name);

    const others = new Set<string>();
    for (const o of members) {
      if (o.id === m.id) continue;
      for (const p of nameParts(o.name)) {
        if (own.some((x) => x.toLowerCase() === p.toLowerCase())) continue;
        if (mentions(m.bio, p)) others.add(p);
      }
    }
    if (others.size) problems.push(`mentions ${[...others].join(", ")} — a different team member`);

    if (own.length && !own.some((p) => mentions(m.bio!, p))) {
      problems.push(`never mentions ${m.name} by name — check it describes this person`);
    }

    if (/ascend\s*360/i.test(m.bio)) problems.push("still uses the old name “ascend360”");

    if (problems.length) out[m.id] = problems;
  }
  return out;
}
