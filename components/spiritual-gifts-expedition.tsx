"use client";

import { useEffect, useRef } from "react";
import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "@/components/course-progress";
import styles from "./spiritual-gifts-expedition.module.css";

// Scene names describe the journey, never replace the six authored module titles.
export const spiritualGiftsStops = [
  { short: "Base Camp", place: "Prepare at Base Camp", image: "/brand/environments/ranger.webp", alt: "A timber Ranger Station classroom with a relief map, desks, books and expedition gear", invitation: "Settle in at the Ranger Station. Begin with grace, humility, and the purpose of serving others." },
  { short: "Field Kit", place: "Open your Field Kit", image: "/brand/environments/fieldkit-window-table.webp", alt: "An open Field Kit and notebook on a wooden desk beside a jungle-facing window", invitation: "Bring your report to the table. Notice what it offers, and hold its language with curiosity rather than comparison." },
  { short: "Gifts trail", place: "Into the Spiritual Gifts trail", image: "/brand/spiritual-gifts-expedition/gifts-trail.webp", alt: "A sunlit footpath winding between dense jungle foliage along the Spiritual Gifts route", invitation: "Slow down on the trail. Explore what gifts are, what they are not, and why love shapes every expression." },
  { short: "Clearing", place: "Practice in the clearing", image: "/brand/spiritual-gifts-expedition/practice-clearing.webp", alt: "A small clearing opening along the forest footpath, with room to pause and practice", invitation: "Step from understanding into practice. Start small, watch for fruit, and welcome honest feedback from others." },
  { short: "Camp Circles", place: "Study at Camp Circles", image: "/brand/camp-circles/plateau.webp", alt: "Wooden benches gathered around a campfire in a river-facing forest clearing", invitation: "Pause around the circle with Scripture and your questions. Deepen your study without turning gifts into a ranking." },
  { short: "River outlook", place: "Beyond the circle", image: "/brand/spiritual-gifts-expedition/river-outlook.webp", alt: "The river beyond Camp Circles, looking toward a continuing forest journey", invitation: "Look toward the river and the journey ahead. Choose a faithful next step in service, growth, and community." },
] as const;

export function SpiritualGiftsTrail({ modules, activeModule, progress, onSelect }: {
  modules: readonly CourseModule[]; activeModule: number; progress: CourseProgress; onSelect: (index: number) => void;
}) {
  const current = useRef<HTMLButtonElement>(null);
  useEffect(() => { current.current?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [activeModule]);
  return <nav className={styles.trail} aria-label="Spiritual Gifts six-stop trail">
    <div className={styles.trailHeading}><strong>Your Spiritual Gifts trail</strong><span aria-live="polite">{progress.state ? `${modules.flatMap(m => m.lessons).filter(l => progress.done(l.slug)).length} of ${modules.flatMap(m => m.lessons).length} lessons completed` : progress.error ? "Checklist unavailable" : "Loading your saved trail…"}</span></div>
    <div className={styles.route}>
      <svg className={styles.contours} viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path d="M-50 110Q80 0 180 70T410 55T650 70T1050 10M-50 130Q80 20 180 90T410 75T650 90T1050 30M-50 150Q80 40 180 110T410 95T650 110T1050 50M-50 90Q80 -20 180 50T410 35T650 50T1050 -10"/><path className={styles.footpath} d="M83 55C145 55 183 94 250 80S354 32 417 42S520 110 583 94S683 48 750 60S853 38 917 48"/></svg>
      <ol>{modules.map((module, index) => {
        const stop = spiritualGiftsStops[index];
        const completed = module.lessons.every(l => progress.done(l.slug));
        const available = module.lessons.some(l => progress.canVisit(l.slug));
        const selected = index === activeModule;
        const status = !progress.state ? (progress.error ? "Unavailable" : "Loading") : completed ? "Completed" : available ? (progress.state.reviewAllLessons ? "Review" : "Ready") : "Locked";
        return <li key={module.slug} style={{ "--stop-y": [22, 47, 9, 61, 27, 15][index] + "px" } as React.CSSProperties}>
          <button ref={selected ? current : undefined} type="button" className={`${styles.stop} ${selected ? styles.current : ""} ${completed ? styles.completed : ""}`} disabled={!available || progress.busy} aria-current={selected ? "step" : undefined} aria-label={`Stop ${index + 1}, ${stop.short}. ${module.title}. ${selected ? "Current. " : ""}${status}${status === "Locked" ? ". Complete earlier lessons to unlock." : ""}`} onClick={() => onSelect(index)}>
            <span className={styles.marker}>{completed ? <><span aria-hidden="true">✓</span><span className={styles.srOnly}>Stop {index + 1}</span></> : index + 1}</span><strong>{stop.short}</strong><small>{selected ? `Current · ${status.toLowerCase()}` : status}</small>
          </button>
        </li>;
      })}</ol>
    </div>
    <p className={styles.legend}>Follow the numbered trail. Completion comes from your saved lesson checklist.{progress.state?.reviewAllLessons ? " Owner review opens every stop without marking it complete." : " Locked stops open as you complete earlier lessons."}</p>
  </nav>;
}

export function SpiritualGiftsScene({ moduleIndex }: { moduleIndex: number }) {
  const stop = spiritualGiftsStops[moduleIndex];
  if (!stop) return null;
  return <section className={styles.scene} aria-label={`Stop ${moduleIndex + 1}: ${stop.place}`}>
    <figure><img key={stop.image} src={stop.image} alt={stop.alt} fetchPriority="high" /><figcaption>STOP {String(moduleIndex + 1).padStart(2, "0")} / 06</figcaption></figure>
    <div className={styles.sceneCopy}><p className={styles.eyebrow}>Your next stretch of trail</p><h3>{stop.place}</h3><p>{stop.invitation}</p></div>
  </section>;
}
