import Image from "next/image";
import Placeholder from "./Placeholder";
import type { PartnerItem } from "@/lib/content";

export default function PartnerLogos({ partners }: { partners: PartnerItem[] }) {
  if (partners.length === 0) {
    return (
      <Placeholder>
        Partner and funder logos — add each partner (with written permission to display their logo) in Admin → Partners.
      </Placeholder>
    );
  }
  return (
    <ul className="grid grid-cols-2 items-center gap-6 sm:grid-cols-3 lg:grid-cols-5">
      {partners.map((p) => {
        const inner = p.logoUrl ? (
          <Image src={p.logoUrl} alt={p.name} width={160} height={64} className="mx-auto h-12 w-auto object-contain grayscale transition hover:grayscale-0" />
        ) : (
          <span className="block text-center font-display text-lg font-semibold text-ink-soft">{p.name}</span>
        );
        return (
          <li key={p.id} className="flex h-20 items-center justify-center rounded-md border border-line bg-white px-4">
            {p.websiteUrl ? (
              <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={p.logoUrl ? `${p.name} (opens in new tab)` : undefined}>
                {inner}
              </a>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}
