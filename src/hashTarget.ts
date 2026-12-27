import { useEffect } from "react";

export function hashTargetId(hash: string, navigation: string | undefined): string | null {
  const raw = hash.replace(/^#/, "");
  if (!raw || navigation === "back_forward" || navigation === "reload") return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function useHashTarget(): void {
  useEffect(() => {
    const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const id = hashTargetId(window.location.hash, entry?.type);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
}
