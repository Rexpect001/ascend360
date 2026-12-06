import Link from "next/link";
import { ORG } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";
import LegalPage from "@/components/site/LegalPage";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Terms of use", description: "Terms of use for The AJ Foundation website and programmes.", path: "/terms-of-service" });

export default async function TermsPage() {
  const s = await getSettings();
  const email = s["contact.email"];
  return (
    <LegalPage title="Terms of use" updated="December 2026">
      <h2>1. About these terms</h2>
      <p>
        These terms govern your use of this website, operated by the <strong>{ORG.legalName}</strong>, operating as {ORG.brand}.
        By using the site you agree to them.
      </p>
      <h2>2. Our programmes</h2>
      <p>
        Xcel360 and our other programmes are offered free of charge to students. Information shared in sessions is for general
        guidance; we do not guarantee admission to any institution or the award of any scholarship. Participants are expected to
        treat speakers, mentors and other students with respect. We may remove anyone who behaves inappropriately.
      </p>
      <h2>3. Acceptable use</h2>
      <p>Do not misuse the website — for example by submitting false information, spam, malicious code, or attempting to access areas you are not authorised to use.</p>
      <h2>4. Donations</h2>
      <p>
        Donations are voluntary gifts to the {ORG.legalName} and are processed by Paystack. If you believe a donation was made in
        error, contact <a href={`mailto:${email}`}>{email}</a> within 14 days and we will review a refund.
      </p>
      <h2>5. Content and trademarks</h2>
      <p>
        Content on this site belongs to {ORG.brand} or is used with permission. Partner logos are the property of their owners
        and shown with their permission. You may share our content for non-commercial purposes with attribution.
      </p>
      <h2>6. External links</h2>
      <p>We link to third-party sites (e.g. scholarship providers, X/Twitter). We are not responsible for their content or policies.</p>
      <h2>7. Liability</h2>
      <p>The site is provided &ldquo;as is&rdquo;. To the extent permitted by law, we are not liable for loss arising from use of the site or reliance on its content.</p>
      <h2>8. Governing law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>
      <h2>9. Contact</h2>
      <p>Questions? Email <a href={`mailto:${email}`}>{email}</a>. See also our <Link href="/privacy-policy">privacy policy</Link>.</p>
    </LegalPage>
  );
}
