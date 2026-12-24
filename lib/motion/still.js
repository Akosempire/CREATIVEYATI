"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(run) { const media = window.matchMedia(query); media.addEventListener("change", run); return () => media.removeEventListener("change", run); }

// true when the visitor asked for less motion. unlike motion's own hook, the first
// browser render matches the server's html, so nothing is thrown away on load.
export function useStill() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
