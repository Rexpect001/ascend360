import Link from "next/link";
import { Mail, Clock, Phone, MapPin } from "lucide-react";
import { getSettings, socialLinks } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";
import { ORG } from "@/lib/site";
import PageHero from "@/components/site/PageHero";
import ApplicationForm from "@/components/forms/ApplicationForm";
import Placeholder from "@/components/site/Placeholder";
import { SocialIcon } from "@/components/site/SocialIcons";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Contact us",
  description: "Get in touch with The AJ Foundation — questions about Xcel360, partnerships, volunteering, media or donations.",
  path: "/contact",
});

export default async function ContactPage() {
  const s = await getSettings();
  const socials = socialLinks(s);
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd love to hear from you."
        intro={`Questions about Xcel360, partnerships, volunteering or the press — send us a message and we'll reply ${s["contact.responseTime"]}.`}
      />
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <aside className="space-y-8">
            <div>
              <h2 className="text-2xl">Other ways to reach us</h2>
              <ul className="mt-6 space-y-5">
                <li className="flex gap-4">
                  <Mail className="mt-1 text-brand-700" size={20} aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Email</p>
                    <a href={`mailto:${s["contact.email"]}`} className="link">{s["contact.email"]}</a>
                  </div>
                </li>
                <li className="flex gap-4">
                  <Phone className="mt-1 text-brand-700" size={20} aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Phone / WhatsApp</p>
                    {s["contact.phone"] ? <a href={`tel:${s["contact.phone"].replace(/\s/g, "")}`} className="link">{s["contact.phone"]}</a> : <Placeholder inline>phone number</Placeholder>}
                  </div>
                </li>
                <li className="flex gap-4">
                  <Clock className="mt-1 text-brand-700" size={20} aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Response time</p>
                    <p>We reply to every message {s["contact.responseTime"]}.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <MapPin className="mt-1 text-brand-700" size={20} aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Registered office</p>
                    {s["legal.registeredAddress"] ? <p>{s["legal.registeredAddress"]}</p> : <Placeholder inline>registered address</Placeholder>}
                  </div>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-xl">Follow {ORG.short}</h2>
              {socials.length ? (
                <ul className="mt-4 flex flex-wrap gap-3">
                  {socials.map((l) => (
                    <li key={l.key}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline">
                        <SocialIcon name={l.key} /> {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <Placeholder className="mt-4">Social media links — add in Admin → Settings.</Placeholder>
              )}
            </div>
            <div className="rounded-lg bg-sand-100 p-6">
              <h2 className="text-lg">Looking for something specific?</h2>
              <ul className="mt-3 space-y-2">
                <li><Link href="/programs/xcel360#register" className="link">Register for an Xcel360 session</Link></li>
                <li><Link href="/partner" className="link">Partnership enquiries</Link></li>
                <li><Link href="/get-involved/volunteer" className="link">Volunteer</Link> or <Link href="/get-involved/mentor" className="link">mentor</Link></li>
                <li><Link href="/transparency" className="link">Registration &amp; governance documents</Link></li>
              </ul>
            </div>
          </aside>
          <div>
            <ApplicationForm type="contact" />
          </div>
        </div>
      </section>
    </>
  );
}
