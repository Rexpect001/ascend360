import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { amountLabel, paystackConfigured, recordVerifiedTransaction, verifyTransaction, type PaystackTx } from "@/lib/paystack";
import { pageMeta } from "@/lib/seo";
import { ORG } from "@/lib/site";
import ConversionPing from "@/components/site/ConversionPing";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Thank you", description: "Thank you for supporting The AJ Foundation.", path: "/donate/thank-you", noindex: true });

type Props = { searchParams: Promise<{ reference?: string; trxref?: string }> };

export default async function ThankYouPage({ searchParams }: Props) {
  const sp = await searchParams;
  const reference = sp.reference || sp.trxref;
  let tx: PaystackTx | null = null;
  let status: string | null = null;

  if (reference && paystackConfigured()) {
    try {
      tx = await verifyTransaction(reference);
      status = await recordVerifiedTransaction(tx);
    } catch (e) {
      console.error("[thank-you] verify failed:", (e as Error).message);
    }
  }

  const ok = status === "SUCCESS" && tx;

  return (
    <section className="section">
      <div className="container-site max-w-2xl text-center">
        {ok ? (
          <>
            <ConversionPing event="donate_complete" props={{ currency: tx!.currency }} />
            <CheckCircle2 size={56} className="mx-auto text-success" aria-hidden="true" />
            <h1 className="mt-6">Thank you{tx!.metadata?.name ? `, ${tx!.metadata.name.split(" ")[0]}` : ""}.</h1>
            <p className="lead mt-4">
              Your gift of <strong>{amountLabel(tx!.amount, tx!.currency)}</strong> to {ORG.brand} has been received. A receipt is on
              its way to {tx!.customer.email}.
            </p>
            <p className="mt-2 text-sm text-muted">Reference: {tx!.reference}</p>
          </>
        ) : (
          <>
            <AlertCircle size={56} className="mx-auto text-sun-600" aria-hidden="true" />
            <h1 className="mt-6">We couldn&apos;t confirm your payment yet.</h1>
            <p className="lead mt-4">
              If you completed the payment, it may take a moment to confirm — you&apos;ll receive an email receipt. If you were not
              charged, you can try again.
            </p>
            {reference && <p className="mt-2 text-sm text-muted">Reference: {reference}</p>}
          </>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={ok ? "/impact" : "/donate"} className="btn btn-primary">{ok ? "See your impact" : "Back to donate"}</Link>
          <Link href="/" className="btn btn-outline">Home</Link>
        </div>
      </div>
    </section>
  );
}
