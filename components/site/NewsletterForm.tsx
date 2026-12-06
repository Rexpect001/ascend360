"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";

export default function NewsletterForm({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email"), website: fd.get("website"), source: pathname }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      setState("done");
      setMsg("You're subscribed. Look out for session announcements and updates.");
      track("newsletter_signup", { page: pathname });
    } catch (err) {
      setState("error");
      setMsg((err as Error).message);
    }
  }

  if (state === "done") {
    return (
      <p role="status" className={`font-medium ${onDark ? "text-sun-300" : "text-success"}`}>
        {msg}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full" noValidate={false}>
      <div className={`flex ${compact ? "flex-col sm:flex-row" : "flex-col sm:flex-row"} gap-2`}>
        <label htmlFor={`nl-email-${compact ? "c" : "f"}`} className="sr-only">
          Email address
        </label>
        <input
          id={`nl-email-${compact ? "c" : "f"}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className={`input flex-1 ${onDark ? "!border-white/30 !bg-white/10 !text-white placeholder:!text-brand-200" : ""}`}
        />
        {/* Honeypot — hidden from people, filled in by bots */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button type="submit" className="btn btn-primary" disabled={state === "loading"}>
          {state === "loading" ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && (
        <p role="alert" className={`mt-2 text-sm ${onDark ? "text-sun-300" : "text-danger"}`}>
          {msg}
        </p>
      )}
      <p className={`mt-2 text-xs ${onDark ? "text-brand-200" : "text-muted"}`}>
        One or two emails a month. Unsubscribe any time. See our{" "}
        <a href="/privacy-policy" className="underline underline-offset-2">privacy policy</a>.
      </p>
    </form>
  );
}
