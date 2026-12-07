"use client";

import { useEffect, useRef } from "react";
import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "@/components/course-progress";
import styles from "./spiritual-gifts-expedition.module.css";

// Scene names describe the journey, never replace the six authored module titles.
export const spiritualGiftsStops = [
 { short: "Ranger Station", place: "Preparation classroom", image: "/brand/spiritual-gifts-approved/scene-1.webp", alt: "Sunlit timber classroom with ranger, expedition packs and a notebook on the desk", invitation: "Settle into the classroom. Begin with grace, humility, and the purpose of serving others.", action: "Open the desk workbook" },
 { short: "Trail departure", place: "At the trailhead", image: "/brand/spiritual-gifts-approved/scene-2.webp", alt: "A backpack and field notebook beside the jungle trail leaving the station", invitation: "Bring your report to the trail. Notice what it offers, and hold its language with curiosity rather than comparison.", action: "Open your Field Kit" },
 { short: "Deep jungle", place: "Along the gifts trail", image: "/brand/spiritual-gifts-approved/scene-3.webp", alt: "Deep green jungle around a quiet winding path and a field notebook", invitation: "Slow down on the trail. Explore what gifts are, what they are not, and why love shapes every expression.", action: "Open the trail notes" },
 { short: "Sunlit clearing", place: "Practice in the clearing", image: "/brand/spiritual-gifts-approved/scene-4.webp", alt: "An open workbook resting on a log beside a sunlit forest clearing", invitation: "Step from understanding into practice. Start small, watch for fruit, and welcome honest feedback from others.", action: "Open the practice workbook" },
 { short: "Reflection fire", place: "A quiet reflection fire", image: "/brand/spiritual-gifts-approved/scene-5.webp", alt: "A small private reflection fire with a log seat and journal at sunset", invitation: "Pause beside the fire with Scripture and your questions. Make room for quiet study and personal reflection.", action: "Open your reflection journal" },
 { short: "River overlook", place: "The river below", image: "/brand/spiritual-gifts-approved/scene-6.webp", alt: "A notebook on a rock overlooking the river, bridge and forested valley", invitation: "Look toward the river and the journey ahead. Choose a faithful next step in service, growth, and community.", action: "Open your next-step notes" },
] as const;

export function SpiritualGiftsTrail({ modules, activeModule, progress, onSelect }: {
  modules: readonly CourseModule[]; activeModule: number; progress: CourseProgress; onSelect: (index: number) => void;
}) {
  const current = useRef<HTMLButtonElement>(null);
  useEffect(() => { current.current?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [activeModule]);
  return <nav className={styles.trail} aria-label="Spiritual Gifts six-stop trail">
    <div className={styles.trailHeading}><strong>Your Spiritual Gifts trail</strong><span aria-live="polite">{progress.state ? `${modules.flatMap(m => m.lessons).filter(l => progress.done(l.slug)).length} of ${modules.flatMap(m => m.lessons).length} lessons completed` : progress.error ? "Checklist unavailable" : "Loading your saved trail…"}</span></div>
    <div className={styles.route}>
      <img className={styles.mapArt} src="/brand/spiritual-gifts-approved/descending-map.webp" alt="Flat topographic map: Ranger Station at 600, descending through the forest to the river at 100" />
      <ol>{modules.map((module, index) => {
        const stop = spiritualGiftsStops[index];
        const completed = module.lessons.every(l => progress.done(l.slug));
        const available = module.lessons.some(l => progress.canVisit(l.slug));
        const selected = index === activeModule;
        const status = !progress.state ? (progress.error ? "Unavailable" : "Loading") : completed ? "Completed" : available ? (progress.state.reviewAllLessons ? "Review" : "Ready") : "Locked";
        return <li key={module.slug} style={{ "--stop-y": [0, 0, 0, 0, 0, 0][index] + "px" } as React.CSSProperties}>
          <button ref={selected ? current : undefined} type="button" className={`${styles.stop} ${selected ? styles.current : ""} ${completed ? styles.completed : ""}`} disabled={!available || progress.busy} aria-current={selected ? "step" : undefined} aria-label={`Stop ${index + 1}, ${stop.short}. ${module.title}. ${selected ? "Current. " : ""}${status}${status === "Locked" ? ". Complete earlier lessons to unlock." : ""}`} onClick={() => onSelect(index)}>
            <span className={styles.marker}>{completed ? <><span aria-hidden="true">✓</span><span className={styles.srOnly}>Stop {index + 1}</span></> : index + 1}</span><strong>{stop.short}</strong><small>{selected ? `Current · ${status.toLowerCase()}` : status}</small>
          </button>
        </li>;
      })}</ol>
    </div>
    <p className={styles.legend}>Ranger Station · highest ground → River · lowest ground. Completion comes from your saved lesson checklist.{progress.state?.reviewAllLessons ? " Owner review opens every stop without marking it complete." : " Locked stops open as you complete earlier lessons."}</p>
  </nav>;
}

export function SpiritualGiftsScene({ moduleIndex, open, onToggle }: { moduleIndex: number; open: boolean; onToggle: () => void }) {
 const stop = spiritualGiftsStops[moduleIndex];
 if (!stop) return null;
 return <section className={styles.arrival} aria-label={`Stop ${moduleIndex + 1}: ${stop.place}`}>
  <p className={styles.eyebrow}>Spiritual Gifts · Stop {moduleIndex + 1} of 6</p>
  <h3>{stop.place}</h3>
  {!open && <p>{stop.invitation}</p>}
  <button className="sg-workbook-toggle" type="button" aria-expanded={open} aria-controls="sg-learning-workbook" onClick={onToggle}>{open ? "Close workbook · return to the scene" : stop.action}</button>
 </section>;
}
