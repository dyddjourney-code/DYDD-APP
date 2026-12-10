"use client";
import { useAnonymousCourseReview } from "./anonymous-course-review";
import { sharedFieldKitImage } from "./shared-field-kit-scene";
import { TrailArtworkTargets } from "./trail-artwork-targets";

import { useRef } from "react";
import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "@/components/course-progress";
import styles from "./spiritual-gifts-expedition.module.css";

// Scene names describe the journey, never replace the six authored module titles.
export const spiritualGiftsStops = [
 { short: "Ranger Station", place: "Preparation classroom", image: "/brand/trail-world/classroom.webp", alt: "Shared sunlit timber classroom, with expedition packs and a notebook on the desk; no instructor", invitation: "Settle into the classroom. Begin with grace, humility, and the purpose of serving others.", action: "Open the desk workbook" },
 { short: "DESIGN Field Kit", place: "Inside the DESIGN Field Kit hut", image: sharedFieldKitImage, alt: "A Spiritual Gifts report rests on a stump table inside the timber DESIGN Field Kit hut", invitation: "Bring your report to the trail. Notice what it offers, and hold its language with curiosity rather than comparison.", action: "Open your Field Kit" },
 { short: "Deep jungle", place: "Along the gifts trail", image: "/brand/trail-world/gifts-3.webp", alt: "Deep green jungle around a quiet winding path and a field notebook", invitation: "Slow down on the trail. Explore what gifts are, what they are not, and why love shapes every expression.", action: "Open the trail notes" },
 { short: "Sunlit clearing", place: "Practice in the clearing", image: "/brand/spiritual-gifts-mobile/scene-4.webp", alt: "An open workbook resting on a log beside a sunlit forest clearing", invitation: "Step from understanding into practice. Start small, watch for fruit, and welcome honest feedback from others.", action: "Open the practice workbook" },
 { short: "Reflection fire", place: "A quiet reflection fire", image: "/brand/gift-cleanup/further-study-clean-table.webp", alt: "Camp Circles fire beside the river, with a closed Spiritual Gifts Field Notes book resting on the right timber bench and the bridge behind", invitation: "Pause beside the fire with Scripture and your questions. Make room for quiet study and personal reflection.", action: "Open your reflection journal" },
 { short: "River overlook", place: "The river below", image: "/brand/trail-world/gifts-6.webp", alt: "A field notebook on a low rocky bank close to the river, with the bridge behind", invitation: "Look toward the river and the journey ahead. Choose a faithful next step in service, growth, and community.", action: "Open your next-step notes" },
] as const;

export function SpiritualGiftsTrail({ modules, activeModule, progress, onSelect, workbookOpen, onClose }: {
  modules: readonly CourseModule[]; activeModule: number; progress: CourseProgress; onSelect: (index: number) => void; workbookOpen?: boolean; onClose?:()=>void;
}) {
  const current = useRef<HTMLButtonElement>(null);

  return <nav className={styles.trail} aria-label="Spiritual Gifts six-stop trail">
    <div className={styles.terrainViewport} tabIndex={0} role="region" aria-label="Topographic trail map; scroll horizontally to explore"><div style={{position:"relative",width:"100%",minWidth:900}}><img className={styles.mapArt} src="/brand/spiritual-gifts-approved/descending-map.webp" width="1200" height="174" alt="Topographic elevation contours follow the forest trail from the Ranger Station down to the river" /><TrailArtworkTargets modules={modules} progress={progress} activeModule={activeModule} onSelect={onSelect} points={[[200,33],[352,78],[543,98],[705,109],[860,125],[1036,141]]} viewBox="0 0 1200 174" /></div></div>
    <div className={styles.trailHeading}><strong>Your Spiritual Gifts trail</strong><span aria-live="polite">{progress.state ? `${modules.flatMap(m => m.lessons).filter(l => progress.done(l.slug)).length} of ${modules.flatMap(m => m.lessons).length} lessons completed` : progress.error ? "Checklist unavailable" : "Loading your saved trail…"}</span>{workbookOpen && <button type="button" className={styles.backScene} onClick={onClose}>Back to scene</button>}</div>
    <div className={styles.progressTrack} role="progressbar" aria-label="Saved lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}><span style={{width:`${progress.percent}%`}} /></div>
    <div className={styles.route}>
      <ol>{modules.map((module, index) => {
        const stop = spiritualGiftsStops[index];
        const completed = module.lessons.every(l => progress.done(l.slug));
        const available = module.lessons.some(l => progress.canVisit(l.slug));
        const selected = index === activeModule;
        const status = !progress.state ? (progress.error ? "Unavailable" : "Loading") : completed ? "Completed" : available ? (progress.state.reviewAllLessons ? "Review" : "Ready") : "Locked";
        return <li key={module.slug} style={{ "--stop-y": [0, 0, 0, 0, 0, 0][index] + "px" } as React.CSSProperties}>
          <button ref={selected ? current : undefined} type="button" className={`${styles.stop} ${selected ? styles.current : ""} ${completed ? styles.completed : ""}`} disabled={!available || progress.busy} aria-current={selected ? "step" : undefined} aria-label={`Stop ${index + 1}, ${stop.short}. ${module.title}. ${selected ? "Current. " : ""}${status}${status === "Locked" ? ". Complete your assessment and earlier lessons to unlock." : ""}`} onClick={() => onSelect(index)}>
            <span className={styles.marker}>{completed ? <><span aria-hidden="true">✓</span><span className={styles.srOnly}>Stop {index + 1}</span></> : <span aria-hidden="true">•</span>}</span><strong>{module.title.replace(/^Module\s+\d+:\s*/i, "")}</strong><small>{selected ? `Current · ${status.toLowerCase()}` : status}</small>
          </button>
        </li>;
      })}</ol>
    </div>

  </nav>;
}

export function SpiritualGiftsScene({ moduleIndex, open, onToggle, moduleTitle, disabled=false }: { disabled?:boolean; moduleIndex: number; open: boolean; onToggle: () => void; moduleTitle?: string }) {
 const stop = spiritualGiftsStops[moduleIndex];
 const label = moduleIndex === 2 ? "Start Spiritual Gifts Module" : `Continue with ${(moduleTitle || ["Welcome and Orientation", "Unpacking Your Report", "Spiritual Gifts", "Learned by Doing", "Further Study", "What’s Next"][moduleIndex]).replace(/^Module\s+\d+:\s*/, "")}`;
 if (!stop) return null;
 return <><section className={styles.arrival} aria-label={`Stop ${moduleIndex + 1}: ${stop.place}`} aria-description={stop.alt}>
  {!open && moduleIndex === 4 && <div className={styles.benchBookPlane}><div className={styles.benchBookCanvas} data-trail-scene-canvas><button className={styles.benchBookTarget} type="button" disabled={disabled} onClick={onToggle} aria-label="Open Spiritual Gifts Field Notes · Further Study" aria-controls="sg-learning-workbook" /></div></div>}
  <button className="sg-workbook-toggle" type="button" disabled={disabled} aria-label={open ? "Close lesson and return to current place" : label} aria-expanded={open} aria-controls="sg-learning-workbook" onClick={onToggle}>{open ? "Close lesson" : label}</button>
 </section></>;
}

export function SpiritualGiftsResults({ progress, compact }: {progress:CourseProgress;compact:boolean}) {
 const review=useAnonymousCourseReview();
 if(review)return <section className="sg-assessment-connection"><p>Course review · No personal assessment results are loaded. All teaching is open for review.</p></section>;
 const state=progress.state;
 if(!state)return <section className="sg-assessment-connection" aria-label="Your Spiritual Gifts assessment"><p role="status">{progress.error || "Checking your saved assessment…"}</p>{progress.error && <button type="button" onClick={()=>void progress.reload()}>Retry connection</button>}</section>;
 if(!state.assessmentComplete)return <section className="sg-assessment-connection sg-assessment-needed" aria-label="Your Spiritual Gifts assessment">
  <p className="section-label">Ranger Station · Before you leave</p><h3>Your assessment belongs here.</h3><p>Read the introduction, then complete your Spiritual Gifts assessment at this desk. Your saved results unlock the trail beyond the Ranger Station.</p><a href="/spiritual-gifts?channel=app&lane=fruitlife">Begin your assessment</a><button type="button" onClick={async()=>{const saved=await progress.reload();if(saved?.assessmentComplete)window.location.reload();}}>I’ve completed it · check my results</button>
 </section>;
 return <section className="sg-assessment-connection" aria-label="Your saved Spiritual Gifts results" data-snapshot-id={state.assessmentSnapshotId}>
  <div className="sg-result-heading"><strong>Assessment completed · results connected</strong><a href="/courses/report/spiritual-gifts">Open my report</a></div>
  <p className="sg-gift-names">{state.gifts?.map(g=>g.name).join(" · ") || "Your completed report is saved to your account."}</p>
  {!compact && <details><summary>Explore my saved gifts</summary><ol>{state.gifts?.map(g=><li key={g.name}><strong>{g.name}{g.score!==null ? ` · ${g.score}` : ""}</strong>{g.definition && <p>{g.definition}</p>}{g.scriptures && <small>{g.scriptures}</small>}</li>)}</ol></details>}
 </section>;
}
