"use client";

/**
 * Minimal, dependency-free toast. Appends an ARIA live-region message to the
 * page and removes it after a few seconds.
 */
function show(message: string, kind: "success" | "error") {
  if (typeof document === "undefined") return;
  let region = document.getElementById("ajf-toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "ajf-toast-region";
    region.setAttribute("aria-live", "polite");
    region.style.cssText =
      "position:fixed;bottom:1.25rem;right:1.25rem;z-index:10000;display:flex;flex-direction:column;gap:.5rem;max-width:22rem";
    document.body.appendChild(region);
  }
  const el = document.createElement("div");
  el.setAttribute("role", kind === "error" ? "alert" : "status");
  el.textContent = message;
  el.style.cssText = `padding:.75rem 1rem;border-radius:.5rem;font:500 14px/1.4 system-ui,sans-serif;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.18);background:${
    kind === "error" ? "#B42318" : "#0E6B4F"
  }`;
  region.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

export const toast = {
  success: (m: string) => show(m, "success"),
  error: (m: string) => show(m, "error"),
};
