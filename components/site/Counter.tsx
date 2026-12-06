"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animated number. Renders the final value on the server (good for SEO, no-JS
 * and screen readers) and only animates when in view and motion is allowed.
 */
export default function Counter({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1400;
        const tick = (now: number) => {
          // rAF timestamps can precede `start`; clamp so we never show negatives.
          const p = Math.min(Math.max((now - start) / dur, 0), 1);
          setDisplay(Math.round((1 - Math.pow(1 - p, 3)) * value));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        setDisplay(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">
        {display.toLocaleString("en-NG")}
        {suffix}
      </span>
      <span className="sr-only">
        {value.toLocaleString("en-NG")}
        {suffix}
      </span>
    </span>
  );
}
