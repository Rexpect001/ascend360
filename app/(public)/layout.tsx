import { Fraunces, Inter } from "next/font/google";
import Script from "next/script";
import type { Metadata, Viewport } from "next";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import PageViewTracker from "@/components/ui/PageViewTracker";
import { JsonLd } from "@/lib/seo";
import { ORG, SITE_URL } from "@/lib/site";
import { getSettings, socialLinks } from "@/lib/settings";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  axes: ["opsz"],
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#173C8C",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${ORG.brand} — Education, opportunity & climate action in Nigeria`,
    template: `%s | ${ORG.brand}`,
  },
  description:
    "The AJ Foundation (Alabi Johnson Humanitarian Foundation) is a registered Nigerian NGO opening doors to scholarships, AI skills and careers for young Nigerians through Xcel360 — aligned with SDGs 4, 1 and 13.",
  applicationName: ORG.brand,
  authors: [{ name: ORG.brand }],
  creator: ORG.legalName,
  publisher: ORG.legalName,
  robots: { index: true, follow: true },
  openGraph: { siteName: ORG.brand, locale: "en_NG", type: "website", url: SITE_URL },
  twitter: { card: "summary_large_image" },
};

const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": `${SITE_URL}/#organization`,
    name: ORG.brand,
    legalName: ORG.legalName,
    alternateName: [ORG.short, ORG.formerName],
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    description: ORG.mission,
    foundingDate: String(ORG.foundedYear),
    foundingLocation: { "@type": "Country", name: "Nigeria" },
    areaServed: { "@type": "Country", name: "Nigeria" },
    email: s["contact.email"],
    ...(s["legal.cacNumber"] ? { identifier: { "@type": "PropertyValue", propertyID: "CAC", value: s["legal.cacNumber"] } } : {}),
    sameAs: socialLinks(s).map((l) => l.href),
  };

  return (
    <html lang="en-NG" className={`${display.variable} ${body.variable}`}>
      <head>
        {/* Enables scroll-reveal styles only when JS runs (progressive enhancement) */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <JsonLd data={orgSchema} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <PageViewTracker />
        <Header />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        {PLAUSIBLE_DOMAIN && (
          <Script defer data-domain={PLAUSIBLE_DOMAIN} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
