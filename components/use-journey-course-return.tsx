"use client";
import { useEffect, useState } from "react";
import { isJourneyOrigin, journeyCourseReturn, type JourneyReturnTrail } from "@/lib/journey/course-return";

/** URL is authoritative. Session fallback is restricted to refresh/history restore,
 * so a later ordinary course entry cannot inherit an earlier Journey visit. */
export function useJourneyCourseReturn(trail: JourneyReturnTrail | null) {
  const [fromJourney, setFromJourney] = useState(false);
  useEffect(() => {
    if (!trail) { setFromJourney(false); return; }
    const url = new URL(window.location.href);
    const key = `dydd-journey-course-return:${trail}`;
    let active = isJourneyOrigin(url.searchParams.get("from"));
    try {
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (!url.searchParams.has("from") && (navigation?.type === "reload" || navigation?.type === "back_forward")) {
        active = sessionStorage.getItem(key) === "journey";
      }
      if (active) sessionStorage.setItem(key, "journey");
      else sessionStorage.removeItem(key);
    } catch { /* The URL works when browser storage is disabled. */ }
    if (active && !url.searchParams.has("from")) {
      url.searchParams.set("from", "journey");
      window.history.replaceState(window.history.state, "", url);
    }
    setFromJourney(active);
  }, [trail]);
  return fromJourney && trail ? journeyCourseReturn(trail) : null;
}

export function JourneyCourseReturnLink({ href, complete }: { href: string | null; complete: boolean }) {
  return href && complete ? <p className="journey-course-return" style={{ position: "relative", zIndex: 6, textAlign: "center" }}><a className="button primary" href={href}>Return to Journey</a></p> : null;
}
