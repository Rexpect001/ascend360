import Link from "next/link";
import { ORG } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";
import LegalPage from "@/components/site/LegalPage";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Privacy policy", description: "How The AJ Foundation collects, uses and protects your personal data.", path: "/privacy-policy" });

export default async function PrivacyPolicyPage() {
  const s = await getSettings();
  const email = s["contact.email"];
  return (
    <LegalPage title="Privacy policy" updated="December 2026">
      <h2>1. Who we are</h2>
      <p>
        This website is operated by the <strong>{ORG.legalName}</strong> (&ldquo;{ORG.brand}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), a
        non-profit registered with the Corporate Affairs Commission of Nigeria. We are the data controller for personal data
        collected through this website and our programmes. Contact: <a href={`mailto:${email}`}>{email}</a>.
      </p>
      <p>We process personal data in line with the Nigeria Data Protection Act 2023 (NDPA).</p>

      <h2>2. What we collect</h2>
      <ul>
        <li><strong>Forms</strong> — when you register for Xcel360, apply to volunteer or mentor, make a partnership enquiry or contact us: your name, email, and the answers you give (e.g. phone number, state, education level, organisation).</li>
        <li><strong>Newsletter</strong> — your email address and the page you subscribed from.</li>
        <li><strong>Donations</strong> — your name, email, amount and payment reference. Card details are entered on Paystack&apos;s secure page; we never see or store them.</li>
        <li><strong>Website analytics</strong> — the page visited, referring site and device type (mobile/tablet/desktop). We do not use advertising cookies or build profiles of individual visitors.</li>
      </ul>

      <h2>3. Why we use it (and our lawful basis)</h2>
      <ul>
        <li>To run our programmes and respond to you — <em>consent</em> and <em>legitimate interests</em>.</li>
        <li>To send session announcements and updates you asked for — <em>consent</em> (you can unsubscribe at any time).</li>
        <li>To process donations and issue receipts — <em>contract</em> and <em>legal obligation</em>.</li>
        <li>To produce aggregated, anonymised impact statistics for reports and funders — <em>legitimate interests</em>. No individual is identifiable.</li>
      </ul>

      <h2>4. Children and young people</h2>
      <p>
        Many Xcel360 participants are students, some under 18. We collect only what we need to run sessions. We will not publish
        any student&apos;s story, name or photo without their written consent — and, for under-18s, the consent of a parent or guardian.
      </p>

      <h2>5. Who we share it with</h2>
      <p>We never sell your data. We use trusted service providers who process data on our behalf:</p>
      <ul>
        <li>Website hosting and database (Vercel, Neon)</li>
        <li>Email delivery (Resend)</li>
        <li>Payments (Paystack)</li>
        <li>Spam protection on forms (Cloudflare Turnstile)</li>
        <li>Privacy-friendly analytics (Plausible), if enabled</li>
      </ul>
      <p>Some providers store data outside Nigeria; where they do, we rely on appropriate safeguards as required by the NDPA.</p>

      <h2>6. How long we keep it</h2>
      <p>
        Form submissions: up to 2 years after our last contact with you. Donation records: as long as required for financial and
        tax records. Newsletter: until you unsubscribe.
      </p>

      <h2>7. Your rights</h2>
      <p>
        You can ask to access, correct, delete or port your data, object to or restrict processing, and withdraw consent at any
        time. Email <a href={`mailto:${email}`}>{email}</a>. You may also complain to the Nigeria Data Protection Commission (NDPC).
      </p>

      <h2>8. Security</h2>
      <p>Data is encrypted in transit (HTTPS), access to our admin system is restricted to authorised staff, and we review access regularly.</p>

      <h2>9. Changes</h2>
      <p>We will post any changes on this page. See also our <Link href="/terms-of-service">terms of use</Link>.</p>
    </LegalPage>
  );
}
