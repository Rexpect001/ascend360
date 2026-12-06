import type { Metadata } from "next";
import { ORG, SITE_URL } from "@/lib/site";

/** Consistent per-page metadata: title, description, canonical, OG, Twitter. */
export function pageMeta({
  title,
  description,
  path,
  image,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  noindex?: boolean;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const images = image ? [{ url: image }] : undefined; // falls back to app/opengraph-image
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | ${ORG.brand}`, description, url, siteName: ORG.brand, locale: "en_NG", type: "website", ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title: `${title} | ${ORG.brand}`, description, ...(image ? { images: [image] } : {}) },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here; escape "<" to prevent breaking out of the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
