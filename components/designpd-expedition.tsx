"use client";
import { TrailContourMap } from "./trail-contour-map";

import { SharedFieldKitScene, sharedFieldKitImage } from "./shared-field-kit-scene";
import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "@/components/course-progress";
import styles from "./designpd-expedition.module.css";

type Insight = { label: string; value: string };
/** Presentation only: stored report labels and reflection keys are never rewritten. */
export function designPdDisplayLabel(value: string) { return value.replaceAll("_", " "); }

export type DesignPdIdentitySnapshot = {
  connected: boolean;
  primary: string;
  secondary: string;
  scores: readonly { name: string; points: string; band: string }[];
};

/** Only accepts the server projection of the authenticated learner's saved DesignID. */
export function DesignPdIdentityMatrix({ snapshot }: { snapshot?: DesignPdIdentitySnapshot }) {
  const colors: Record<string, string> = { Architect: "#D4A451", Artisan: "#647C9B", Shepherd: "#739D5E", Steward: "#5A496B" };
  return <section className={styles.identity} data-designid-matrix aria-label="Your saved DesignID score matrix">
    <h3>Your DesignID score matrix</h3>
    {!snapshot?.connected ? <p role="status">No saved DesignID report is connected to this account yet. Your personal scores will appear here when your completed assessment is connected.</p> : <>
      <dl className={styles.identityNames}>{[["Primary", snapshot.primary], ["Secondary", snapshot.secondary]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ? designPdDisplayLabel(value) : "Not available in your saved report"}</dd></div>)}</dl>
      <div className={styles.matrixScroll} tabIndex={0} role="region" aria-label="Saved DesignID reflection scores">
        <table><thead><tr><th scope="col">Reflection</th><th scope="col">Saved score</th><th scope="col">Capacity</th></tr></thead><tbody>
          {Object.entries(colors).map(([name, color]) => {
            const row = snapshot.scores.find(score => score.name === name);
            return <tr key={name}><th scope="row" style={{ borderLeft: `6px solid ${color}`, backgroundColor: `${color}26` }}>{name}</th><td>{row?.points?.trim() ? row.points : "Not available"}</td><td>{row?.band ? designPdDisplayLabel(row.band) : "Not available"}</td></tr>;
          })}
        </tbody></table>
      </div>
    </>}
  </section>;
}

/** The same saved three-axis result can be used beside the What You See lesson. */
export function DesignPdTendencies({ insights }: { insights: readonly Insight[] }) {
  return <dl className={styles.tendencies} aria-label="Your saved Plan, Decide, and Do tendencies">
    {["Plan", "Decide", "Do"].map(label => {
      const value = insights.find(row => row.label === label)?.value;
      return <div key={label}><dt>{label}</dt><dd>{value ? designPdDisplayLabel(value) : "Not available in your saved report"}</dd></div>;
    })}
  </dl>;
}

export const designPdStops = [
  { place: "Ranger Station classroom", image: "/brand/trail-world/classroom.webp", alt: "The shared Ranger Station classroom at 600 feet", elevation: 600 },
  { place: "DESIGN Field Kit", image: sharedFieldKitImage, alt: "Inside the carved DESIGN hut, a DesignPD report rests on a tree-stump table" },
  { place: "Bridge approach", image: "/brand/trail-world/pd-bridge-coherent.webp", alt: "The near edge of the bridge above the river, with the local high point ahead", elevation: 250 },
  { place: "Jungle decision trail", image: "/brand/designpd-expedition/scene-4.webp", alt: "A smooth jungle path with the crossed bridge and distant Ranger Station behind" },
  { place: "DesignPD high point", image: "/brand/designpd-expedition/scene-5.webp", alt: "The 1000-foot local high point looks toward Journey at 3200 feet and Expedition at 4400 feet across the jungle valley", elevation: 1000 },
  { place: "Applications bend", image: "/brand/designpd-expedition/scene-6.webp", alt: "A winding trail corner descends from the local high point" },
  { place: "Alignment bend", image: "/brand/designpd-expedition/scene-7.webp", alt: "A different winding jungle corner approaches Waypoint" },
  { place: "Waypoint arch", image: "/brand/pd-cleanup/waypoint-single-trail.webp", alt: "One Waypoint arch at 750 feet opens onto a single winding contour trail descending into the jungle", elevation: 750 },
] as const;

function moduleTitle(title: string) { return designPdDisplayLabel(title.replace(/^Module\s+\d+:\s*/i, "")); }
function reportHref(_query: string) { return "/courses/report/designpd"; }

export function DesignPdResults({ connected, insights, compact = true, reviewQuery = "" }: { connected: boolean; insights: readonly Insight[]; compact?: boolean; reviewQuery?: string }) {
  const tendencies = insights.filter(row => ["Plan", "Decide", "Do"].includes(row.label));
  return <section className={`sg-assessment-connection ${styles.results}`} aria-label="Your saved DesignPD report">
    <div className="sg-result-heading"><strong>{connected ? "Assessment completed" : "DesignPD assessment"}</strong><a href={connected ? reportHref(reviewQuery) : "/courses/arrival/designpd"}>{connected ? "Open my report" : "Open DesignPD"}</a></div>
    {connected ? <p>{tendencies.length ? tendencies.map(row => `${designPdDisplayLabel(row.label)}: ${designPdDisplayLabel(row.value)}`).join(" · ") : "Your saved DesignPD report is connected."}</p> : <p>Begin your assessment in the Discovery Classroom, then bring your report onto the trail.</p>}
    {!compact && connected && <DesignPdTendencies insights={insights} />}
    {!compact && <p>Plan, Decide, and Do: carry your saved tendencies into the eight trail modules.</p>}
  </section>;
}

export function DesignPdStatus({ activeLesson, totalLessons, progress, connected, insights, reviewQuery }: { activeLesson: number; totalLessons: number; progress: CourseProgress; connected: boolean; insights: readonly Insight[]; reviewQuery: string }) {
  return <aside className={styles.status} aria-label="DesignPD trail progress and assessment connection">
    <div className={styles.progressLabel}><strong>Your trail {activeLesson}/{totalLessons}</strong><span>{progress.state ? `${progress.percent}% completed` : progress.error ? "Checklist unavailable" : "Loading saved trail…"}</span></div>
    <div className={styles.progressTrack} role="progressbar" aria-label="Saved DesignPD lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}><span style={{ width: `${progress.percent}%` }} /></div>
    <DesignPdResults connected={connected} insights={insights} reviewQuery={reviewQuery} />
  </aside>;
}

export function DesignPdTrail({ modules, activeModule, progress, onSelect }: { modules: readonly CourseModule[]; activeModule: number; progress: CourseProgress; onSelect: (index: number) => void }) {
  return <nav className={styles.trail} aria-label="DesignPD eight-module trail">
    <h2>Your DesignPD trail</h2>
        <TrailContourMap trail="designpd" activeModule={activeModule} modules={modules.map(module => ({title:module.title,completed:module.lessons.every(lesson=>progress.done(lesson.slug)),available:!progress.busy && module.lessons.some(lesson => progress.canVisit(lesson.slug))}))} onSelect={onSelect} />
    <ol>{modules.map((module, index) => {
      const available = module.lessons.some(lesson => progress.canVisit(lesson.slug));
      const complete = module.lessons.every(lesson => progress.done(lesson.slug));
      const status = !progress.state ? progress.error ? "Unavailable" : "Loading" : complete ? "Completed" : available ? "Ready" : "Complete earlier lessons";
      return <li key={module.slug}><button type="button" disabled={!available || progress.busy} aria-current={index === activeModule ? "step" : undefined} onClick={() => onSelect(index)}><span>{index + 1}</span><strong>{moduleTitle(module.title)}</strong><small>{status}</small></button></li>;
    })}</ol>
  </nav>;
}

export function DesignPdScene({ moduleIndex, moduleTitle: title, learnerName, open, onToggle, disabled=false }: { disabled?:boolean; moduleIndex: number; moduleTitle?: string; learnerName?: string; open: boolean; onToggle: () => void }) {
  const stop = designPdStops[moduleIndex];
  const name = learnerName?.trim();
  return <>
    {!open && moduleIndex !== 1 && <div className={styles.life} aria-hidden="true"><i /><i /><i /></div>}
    {!open && moduleIndex === 1 && <SharedFieldKitScene course="designpd" learnerName={name} />}
    <section className={styles.arrival} aria-label={`Stop: ${stop.place}`} aria-description={stop.alt}>
      <button className="sg-workbook-toggle" type="button" disabled={disabled} aria-expanded={open} aria-controls="sg-learning-workbook" onClick={onToggle}>{open ? "Close lesson" : `Continue with ${moduleTitle(title || stop.place)}`}</button>
    </section>
  </>;
}
