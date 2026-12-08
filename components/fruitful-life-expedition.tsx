"use client";

import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "@/components/course-progress";
import shared from "./spiritual-gifts-expedition.module.css";
import styles from "./fruitful-life-expedition.module.css";

// Places support, never replace, the five authored modules / nineteen lessons.
export const fruitfulLifeStops = [
 { place: "Base Camp classroom", image: "/brand/spiritual-gifts-mobile/scene-1.webp", alt: "The shared sunlit Base Camp classroom with ranger, packs and a desk notebook" },
 { place: "Field Kit clearing", image: "/brand/fruitful-life-360/scene-2.webp", alt: "Canvas Field Kit and open notebook on a timber table beside the east-bank trail" },
 { place: "Sheltered fruit grove", image: "/brand/fruitful-life-360/scene-3.webp", alt: "Fruit trees shelter a quiet path and a blank notebook on a timber bench" },
 { place: "Low practice shelf", image: "/brand/fruitful-life-360/scene-4.webp", alt: "A notebook and compass beside the low rocky practice trail overlooking the river" },
 { place: "Ranger Station porch", image: "/brand/fruitful-life-360/scene-5.webp", alt: "Looking outward from the Ranger Station porch toward the familiar river, bridge and western mountains" },
] as const;

export function FruitfulLifeTrail({modules, activeModule, progress, onSelect}: {modules:readonly CourseModule[];activeModule:number;progress:CourseProgress;onSelect:(index:number)=>void}) {
 const lessons=modules.flatMap(m=>m.lessons);
 return <nav className={`${shared.trail} ${styles.trail}`} aria-label="Fruitful Life 360 five-module trail">
  <div className={shared.terrainViewport} tabIndex={0} role="region" aria-label="Circular east-bank topographic trail; scroll horizontally to explore"><img className={shared.mapArt} src="/brand/fruitful-life-360/trail-map.webp" alt="The five authored modules follow a circular dry-land trail east of the river, from the shared classroom through the Field Kit, fruit grove and low practice shelf, returning to the Ranger Station porch. Illustrative contour elevations 280 to 360." /></div>
  <div className={shared.trailHeading}><strong>Your Fruitful Life 360 trail</strong><span aria-live="polite">{progress.state ? `${lessons.filter(l=>progress.done(l.slug)).length} of ${lessons.length} lessons completed` : progress.error ? "Checklist unavailable" : "Loading your saved trail…"}</span></div>
  <div className={shared.progressTrack} role="progressbar" aria-label="Saved lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}><span style={{width:`${progress.percent}%`}} /></div>
  <div className={shared.route}><ol>{modules.map((module,index)=>{
   const completed=module.lessons.every(l=>progress.done(l.slug));const available=module.lessons.some(l=>progress.canVisit(l.slug));const selected=index===activeModule;
   const status=!progress.state ? progress.error ? "Unavailable" : "Loading" : completed ? "Completed" : available ? progress.state.reviewAllLessons ? "Review" : "Ready" : "Locked";
   return <li key={module.slug}><button type="button" className={`${shared.stop} ${selected?shared.current:""} ${completed?shared.completed:""}`} disabled={!available||progress.busy} aria-current={selected?"step":undefined} aria-label={`${module.title}. ${fruitfulLifeStops[index].place}. ${selected?"Current. ":""}${status}${status==="Locked"?". Complete earlier lessons to unlock.":""}`} onClick={()=>onSelect(index)}><span className={shared.marker} aria-hidden="true">{completed?"✓":"•"}</span><strong>{module.title.replace(/^Module\s+\d+:\s*/,"")}</strong><small>{selected?`Current · ${status.toLowerCase()}`:status}</small></button></li>;
  })}</ol></div>
 </nav>;
}

export function FruitfulLifeScene({moduleIndex,open,onToggle}:{moduleIndex:number;open:boolean;onToggle:()=>void}) {
 const stop=fruitfulLifeStops[moduleIndex];
 return <section className={shared.arrival} aria-label={`Stop: ${stop.place}`} aria-description={stop.alt}>{open&&<h3>{stop.place}</h3>}<button className="sg-workbook-toggle" type="button" aria-label={open?"Close lesson and return to current place":`Start · ${stop.place}`} aria-expanded={open} aria-controls="sg-learning-workbook" onClick={onToggle}>{open?"Close lesson":"Start"}</button></section>;
}

export function FruitfulLifeResults({connected,insights,compact=false}:{connected:boolean;insights:readonly {label:string;value:string}[];compact?:boolean}) {
 return <section className="sg-assessment-connection" aria-label="Your saved Fruitful Life 360 results">
  <div className="sg-result-heading"><strong>{connected?"Your saved Fruitful Life 360 report":"Fruitful Life 360 assessment"}</strong><a href="/fruitlife360?lane=fruitlife">{connected?"Open my report":"Open assessment"}</a></div>
  {connected && compact ? <p>{insights.find(row=>row.label==="Most Visible Fruit List")?.value || "Your most recent saved report is connected."}</p> : connected ? <><p>Your most recent saved submission. Receive it as a gentle formation mirror.</p>{insights.length>0&&<dl className="lesson-insight-list">{insights.map(row=><div key={`${row.label}-${row.value}`}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>}</> : <p>No saved report is connected. Course access and lesson availability follow your existing account permissions.</p>}
 </section>;
}
