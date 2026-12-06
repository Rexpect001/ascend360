"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) };
}

/** Days/hours/minutes until a session. Updates once a minute (cheap on mobile). */
export default function Countdown({ to, onDark = false }: { to: string; onDark?: boolean }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // First tick runs async so server and client markup match (no clock on the server).
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  if (now === null) return null;
  const diff = target - now;
  if (diff <= 0) {
    return <p className={`font-semibold ${onDark ? "text-sun-300" : "text-success"}`}>Happening now — join on X Spaces</p>;
  }
  const { d, h, m } = parts(diff);
  const box = `flex min-w-16 flex-col items-center rounded-md px-3 py-2 ${onDark ? "bg-white/10 text-white" : "bg-xcel-50 text-xcel-900"}`;
  return (
    <div className="flex gap-2" role="timer" aria-label={`Starts in ${d} days, ${h} hours and ${m} minutes`}>
      {[
        [d, "days"],
        [h, "hrs"],
        [m, "mins"],
      ].map(([v, l]) => (
        <span key={l as string} className={box} aria-hidden="true">
          <span className="font-display text-2xl font-semibold tabular-nums">{String(v).padStart(2, "0")}</span>
          <span className="text-xs uppercase tracking-wider opacity-80">{l}</span>
        </span>
      ))}
    </div>
  );
}
