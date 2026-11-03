"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * Reads view state from the URL and writes it back with the native History API, which the
 * Next.js router observes. Selections are shareable and the back button undoes them, without
 * a server round trip. Components using this must sit inside a Suspense boundary.
 */
export function useQueryState() {
  const params = useSearchParams();
  const set = useCallback((changes: Record<string, string | null>, mode: "push" | "replace" = "push") => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    const query = next.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);
  return [params, set] as const;
}
