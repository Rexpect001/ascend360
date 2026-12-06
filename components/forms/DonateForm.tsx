"use client";

import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { track } from "@/lib/analytics";

type Tier = { amount: number; funds: string | null };

export default function DonateForm({
  currencies,
  tiers,
  enabled,
}: {
  currencies: ("NGN" | "USD")[];
  tiers: Record<"NGN" | "USD", readonly Tier[]>;
  enabled: boolean;
}) {
  const [currency, setCurrency] = useState<"NGN" | "USD">(currencies[0] ?? "NGN");
  const [amount, setAmount] = useState<number | "">(tiers[currency][1]?.amount ?? "");
  const [custom, setCustom] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");
  const sym = currency === "NGN" ? "₦" : "$";
  const current = tiers[currency].find((t) => t.amount === amount);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!amount || Number(amount) <= 0) {
      setError("Please choose or enter an amount.");
      setState("error");
      return;
    }
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          currency,
          email: fd.get("email"),
          name: fd.get("name"),
          message: fd.get("message"),
          tier: custom ? "custom" : String(amount),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) throw new Error(json.error || "Something went wrong.");
      track("donate_start", { currency, amount: Number(amount) });
      window.location.href = json.url;
    } catch (err) {
      setState("error");
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 md:p-8" aria-label="Donation form">
      {currencies.length > 1 && (
        <fieldset>
          <legend className="label">Currency</legend>
          <div className="mt-1 inline-flex rounded-full bg-sand-100 p-1">
            {currencies.map((c) => (
              <label key={c} className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold ${currency === c ? "bg-white text-ink shadow-soft" : "text-muted"}`}>
                <input
                  type="radio"
                  name="currency"
                  value={c}
                  checked={currency === c}
                  onChange={() => {
                    setCurrency(c);
                    setAmount(tiers[c][1]?.amount ?? "");
                    setCustom(false);
                  }}
                  className="sr-only"
                />
                {c === "NGN" ? "₦ Naira" : "$ US Dollar"}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="mt-6">
        <legend className="label">Choose an amount</legend>
        <div className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiers[currency].map((t) => (
            <label
              key={t.amount}
              className={`flex min-h-14 cursor-pointer items-center justify-center rounded-md border-2 font-display text-xl font-semibold transition ${
                !custom && amount === t.amount ? "border-brand-700 bg-brand-50 text-brand-800" : "border-sand-300 text-ink hover:border-brand-300"
              }`}
            >
              <input
                type="radio"
                name="preset"
                className="sr-only"
                checked={!custom && amount === t.amount}
                onChange={() => {
                  setCustom(false);
                  setAmount(t.amount);
                }}
              />
              {sym}
              {t.amount.toLocaleString()}
            </label>
          ))}
        </div>
        <div className="mt-3">
          <label htmlFor="custom-amount" className="text-sm font-semibold text-ink">Or enter another amount</label>
          <div className="relative mt-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-muted" aria-hidden="true">{sym}</span>
            <input
              id="custom-amount"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              className="input !pl-9"
              value={custom ? amount : ""}
              placeholder="Other amount"
              onChange={(e) => {
                setCustom(true);
                setAmount(e.target.value === "" ? "" : Number(e.target.value));
              }}
            />
          </div>
        </div>
        <p className="mt-3 min-h-6 text-sm text-ink-soft" aria-live="polite">
          {current?.funds ? current.funds : ""}
        </p>
      </fieldset>

      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="d-name" className="label">Full name</label>
          <input id="d-name" name="name" className="input" autoComplete="name" maxLength={120} />
        </div>
        <div>
          <label htmlFor="d-email" className="label">Email (for your receipt) <span className="text-danger" aria-hidden="true">*</span></label>
          <input id="d-email" name="email" type="email" required className="input" autoComplete="email" maxLength={200} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="d-msg" className="label">Message (optional)</label>
          <input id="d-msg" name="message" className="input" maxLength={500} placeholder="e.g. In memory of…" />
        </div>
      </div>

      {state === "error" && <p role="alert" className="field-error mt-4">{error}</p>}

      <button type="submit" className="btn btn-primary mt-6 w-full text-lg" disabled={state === "loading" || !enabled} aria-disabled={!enabled}>
        {state === "loading" ? <Loader2 className="animate-spin" size={20} aria-hidden="true" /> : <Lock size={18} aria-hidden="true" />}
        {state === "loading" ? "Redirecting to secure checkout…" : `Give ${amount ? `${sym}${Number(amount).toLocaleString()}` : ""} securely`}
      </button>
      {!enabled && <p className="mt-3 text-sm text-muted">Online card giving is being set up. Please use bank transfer below in the meantime.</p>}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
        <Lock size={12} aria-hidden="true" /> Payments are processed securely by Paystack. We never see or store your card details.
      </p>
    </form>
  );
}
