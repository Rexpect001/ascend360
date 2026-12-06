"use client";

declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Record<string, string | number> }) => void;
  }
}

/**
 * Conversion tracking. Sends to Plausible (if configured) and to the built-in
 * privacy-friendly analytics table as a synthetic path `/_event/<name>`.
 * No cookies, no personal data.
 */
export function track(event: string, props?: Record<string, string | number>) {
  try {
    window.plausible?.(event, props ? { props } : undefined);
    const suffix = props ? "/" + Object.values(props).join("/") : "";
    fetch("/api/analytics/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: `/_event/${event}${suffix}`.slice(0, 200), referrer: null }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* tracking must never break the UI */
  }
}
