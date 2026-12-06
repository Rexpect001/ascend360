"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Fires a single conversion event when rendered (e.g. donation confirmed). */
export default function ConversionPing({ event, props }: { event: string; props?: Record<string, string | number> }) {
  useEffect(() => {
    track(event, props);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
