import Link from "next/link";
import { Mail } from "lucide-react";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import SdgBadge from "./SdgBadge";
import { SocialIcon } from "./SocialIcons";
import Placeholder from "./Placeholder";
import { ORG } from "@/lib/site";
import { getSettings, cacDisplay, socialLinks } from "@/lib/settings";

const columns = [
  {
    title: "Organisation",
    links: [
      { label: "About us", href: "/about" },
      { label: "Our team", href: "/team" },
      { label: "Impact", href: "/impact" },
      { label: "Transparency & governance", href: "/transparency" },
      { label: "News & stories", href: "/news" },
    ],
  },
  {
    title: "Programs",
    links: [
      { label: "Xcel360", href: "/programs/xcel360" },
      { label: "Poverty Reduction", href: "/programs/poverty-reduction" },
      { label: "Climate Action", href: "/programs/climate-action" },
      { label: "All programs", href: "/programs" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { label: "Students", href: "/get-involved/student" },
      { label: "Volunteers", href: "/get-involved/volunteer" },
      { label: "Mentors", href: "/get-involved/mentor" },
      { label: "Partner with us", href: "/partner" },
      { label: "Donate", href: "/donate" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default async function Footer() {
  const s = await getSettings();
  const cac = cacDisplay(s);
  const socials = socialLinks(s);
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-ink text-brand-100">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="container-site grid gap-6 py-12 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-2xl text-white md:text-3xl">Never miss an Xcel360 session</h2>
            <p className="mt-2 text-brand-200">Session dates, scholarship deadlines and impact updates — straight to your inbox.</p>
          </div>
          <NewsletterForm onDark />
        </div>
      </div>

      <div className="container-site grid gap-10 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo onDark />
          <p className="mt-5 max-w-sm text-brand-200">{ORG.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <SdgBadge sdg={4} compact />
            <SdgBadge sdg={1} compact />
            <SdgBadge sdg={13} compact />
          </div>
          <a href={`mailto:${s["contact.email"]}`} className="mt-6 inline-flex items-center gap-2 text-white hover:text-sun-300">
            <Mail size={16} aria-hidden="true" /> {s["contact.email"]}
          </a>
          {socials.length > 0 ? (
            <ul className="mt-5 flex gap-2" aria-label="Social media">
              {socials.map((l) => (
                <li key={l.key}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${ORG.brand} on ${l.label}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-sun-400 hover:bg-sun-500 hover:text-ink"
                  >
                    <SocialIcon name={l.key} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Placeholder className="mt-5 max-w-sm">Social media links (X, LinkedIn, Instagram) — add in Admin → Settings.</Placeholder>
          )}
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-white">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-brand-200 hover:text-white hover:underline underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* Legal identity — required on every page */}
      <div className="border-t border-white/10">
        <div className="container-site space-y-3 py-8 text-sm text-brand-200">
          <p>
            <strong className="text-white">{ORG.brand}</strong> is the operating name of the{" "}
            <strong className="text-white">{ORG.legalName}</strong>, registered with the Corporate Affairs Commission of
            Nigeria ({cac.value}). Registered NGO in Nigeria. Formerly known as {ORG.formerName}.
          </p>
          {!cac.verified && (
            <Placeholder>Full CAC registration number — the partial number above must be confirmed before launch.</Placeholder>
          )}
          <p>Aligned with UN Sustainable Development Goals 4 (Quality Education), 1 (No Poverty) and 13 (Climate Action).</p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {ORG.legalName}. All rights reserved.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy policy</Link></li>
              <li><Link href="/terms-of-service" className="hover:text-white">Terms</Link></li>
              <li><Link href="/transparency" className="hover:text-white">Governance</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
