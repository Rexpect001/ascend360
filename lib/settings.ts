import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { SETTINGS_DEFAULTS, type SettingKey, type Settings } from "@/lib/site";

/**
 * Site settings = defaults from lib/site.ts, overridden by rows in the
 * `site_config` table (editable at /admin/settings). Cached per request.
 */
export const getSettings = cache(async (): Promise<Settings> => {
  const merged = { ...SETTINGS_DEFAULTS } as Settings;
  try {
    const rows = await prisma.siteConfig.findMany({
      where: { key: { in: Object.keys(SETTINGS_DEFAULTS) } },
    });
    for (const row of rows) {
      const v = row.value.trim();
      // Empty = "use the default" (so clearing a field never blanks e.g. the contact email).
      if (v !== "") merged[row.key as SettingKey] = v;
    }
  } catch (e) {
    console.error("[settings] falling back to defaults:", (e as Error).message);
  }
  return merged;
});

/** CAC number to display: the full one if verified, otherwise the partial. */
export function cacDisplay(s: Settings): { value: string; verified: boolean } {
  if (s["legal.cacNumber"]) return { value: s["legal.cacNumber"], verified: true };
  return { value: s["legal.cacPartial"] ?? "", verified: false };
}

export function socialLinks(s: Settings) {
  return [
    { key: "x", label: "X (Twitter)", href: s["social.x"] },
    { key: "linkedin", label: "LinkedIn", href: s["social.linkedin"] },
    { key: "instagram", label: "Instagram", href: s["social.instagram"] },
    { key: "facebook", label: "Facebook", href: s["social.facebook"] },
  ].filter((l): l is { key: string; label: string; href: string } => !!l.href);
}
