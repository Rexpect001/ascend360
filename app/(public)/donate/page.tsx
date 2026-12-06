import Link from "next/link";
import { Landmark, ShieldCheck, FileText } from "lucide-react";
import { DONATION_TIERS, ORG } from "@/lib/site";
import { getSettings, cacDisplay } from "@/lib/settings";
import { CURRENCIES, paystackConfigured } from "@/lib/paystack";
import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/site/PageHero";
import DonateForm from "@/components/forms/DonateForm";
import Placeholder from "@/components/site/Placeholder";
import Faq from "@/components/site/Faq";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Donate",
  description: "Support free Xcel360 sessions, mentorship and scholarship support for young Nigerians. Give securely by card (Paystack) or bank transfer.",
  path: "/donate",
});

function BankRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-3 last:border-0 sm:flex-row sm:justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-ink select-all">{value ?? <Placeholder inline>{label.toLowerCase()}</Placeholder>}</dd>
    </div>
  );
}

export default async function DonatePage() {
  const s = await getSettings();
  const cac = cacDisplay(s);
  const anyFunds = [...DONATION_TIERS.NGN, ...DONATION_TIERS.USD].some((t) => t.funds);

  return (
    <>
      <PageHero
        eyebrow="Donate"
        title="Your gift keeps opportunity free."
        intro="Xcel360 costs students nothing. Donations pay for the speakers, tools, outreach and support that make that possible — and help launch our next programmes."
      />
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="mb-6 text-2xl">Give online</h2>
            <DonateForm currencies={CURRENCIES} tiers={DONATION_TIERS} enabled={paystackConfigured()} />
            {!anyFunds && (
              <Placeholder className="mt-4">
                What each amount funds (e.g. “₦10,000 covers data for X students for a session”) — based on real costs. Edit DONATION_TIERS in lib/site.ts.
              </Placeholder>
            )}
            {!CURRENCIES.includes("USD") && (
              <p className="mt-4 text-sm text-muted">
                Giving from outside Nigeria? Paystack accepts international Visa/Mastercard in naira (your bank converts it), or use the USD bank details.
              </p>
            )}
          </div>
          <aside className="space-y-6">
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-xl"><Landmark size={22} className="text-brand-700" aria-hidden="true" /> Bank transfer</h2>
              <dl className="mt-4 text-[0.9375rem]">
                <BankRow label="Account name" value={s["bank.accountName"]} />
                <BankRow label="Bank" value={s["bank.name"]} />
                <BankRow label="Account number (NGN)" value={s["bank.accountNumber"]} />
                <BankRow label="Domiciliary account (USD)" value={s["bank.usdAccount"]} />
                <BankRow label="SWIFT / BIC" value={s["bank.swift"]} />
              </dl>
              <p className="mt-4 text-sm text-muted">
                After transferring, please <Link href="/contact" className="link">let us know</Link> so we can send a receipt.
              </p>
            </div>
            <div className="rounded-lg bg-sand-100 p-6">
              <h2 className="flex items-center gap-2 text-xl"><ShieldCheck size={22} className="text-success" aria-hidden="true" /> Our promise</h2>
              <p className="mt-3 text-ink-soft">
                Donations go to the {ORG.legalName} ({cac.value}), the registered entity behind {ORG.brand}. We publish
                financial summaries and annual reports on our <Link href="/transparency" className="link">Transparency page</Link>.
              </p>
              <Placeholder className="mt-3">
                Confirm whether donations are tax-deductible for any donors (Nigerian / international) — don&apos;t claim it unless confirmed.
              </Placeholder>
            </div>
            <div className="rounded-lg border border-line p-6">
              <h2 className="flex items-center gap-2 text-xl"><FileText size={22} className="text-brand-700" aria-hidden="true" /> Giving as an organisation?</h2>
              <p className="mt-2 text-ink-soft">For grants, sponsorship or matched giving, see <Link href="/partner" className="link">Partner with us</Link>.</p>
            </div>
          </aside>
        </div>
      </section>
      <section className="section bg-sand-50 !pt-12">
        <div className="container-site max-w-3xl">
          <h2 className="mb-6">Questions about giving</h2>
          <Faq
            items={[
              { q: "Is my payment secure?", a: "Yes. Card payments are processed by Paystack, a PCI-DSS certified payment provider. We never see or store your card details." },
              { q: "Will I get a receipt?", a: "Yes — an email receipt is sent automatically for online gifts. For bank transfers, contact us and we'll send one." },
              { q: "Can I give monthly?", a: <>Monthly giving is coming soon. For now, you can set up a standing order using the bank details above, or <Link href="/contact" className="link">contact us</Link>.</> },
              { q: "How is my donation used?", a: "Donations fund the delivery of our programmes and the running costs that make them possible. Our annual report breaks down spending." },
            ]}
          />
        </div>
      </section>
    </>
  );
}
