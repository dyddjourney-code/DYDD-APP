"use client";
import { useRef } from "react";
import { HutBookMount } from "./shared-field-kit-scene";
import { ProjectedScenePage } from "./trail-scene-details";
import { SceneVapour } from "./scene-vapour";
import { TrailArtworkTargets } from "./trail-artwork-targets";

import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "@/components/course-progress";
import shared from "./spiritual-gifts-expedition.module.css";
import styles from "./fruitful-life-expedition.module.css";

// Places support, never replace, the five authored modules / nineteen lessons.
export const fruitfulLifeStops = [
 { place: "Base Camp classroom", image: "/brand/trail-world/classroom.webp", alt: "The shared sunlit Base Camp classroom with packs and a desk notebook; no instructor" },
 { place: "Field Kit clearing", image: "/brand/fruit-cleanup/unpacking-clean-bench.webp", alt: "Fruitful Life 360 DYDD Field Notes leather book on the timber bench beside the east-bank trail" },
 { place: "Sheltered fruit grove", image: "/brand/fruitful-life-360/scene-3.webp", alt: "Fruit trees shelter a quiet path and a Scripture book on a timber bench" },
 { place: "Low practice shelf", image: "/brand/fruitful-life-360/scene-4.webp", alt: "A notebook and compass beside the low rocky practice trail overlooking the river" },
 { place: "Ranger Station porch", image: "/brand/fruitful-life-360/scene-5.webp", alt: "Looking outward from the Ranger Station porch toward the familiar river, bridge and western mountains" },
] as const;

export function FruitfulLifeTrail({modules, activeModule, progress, onSelect}: {modules:readonly CourseModule[];activeModule:number;progress:CourseProgress;onSelect:(index:number)=>void}) {
 const lessons=modules.flatMap(m=>m.lessons);
 return <nav className={`${shared.trail} ${styles.trail}`} aria-label="Fruitful Life 360 five-module trail">
  <div className={shared.terrainViewport} tabIndex={0} role="region" aria-label="East-bank circuit map banner; scroll horizontally to explore"><div style={{position:"relative",width:"100%",minWidth:900}}><img className={shared.mapArt} src="/brand/fruit-cleanup/horizontal-trail.svg" width="1200" height="340" alt="The five authored modules follow a circular dry-land trail east of the river, from the shared classroom through the Field Kit, fruit grove and low practice shelf, returning to the Ranger Station porch. The river remains west of the trail; all five stops stay on dry land." /><TrailArtworkTargets modules={modules} progress={progress} activeModule={activeModule} onSelect={onSelect} points={[[200,195],[400,215],[620,200],[875,215],[1090,180]]} viewBox="0 0 1200 340" /></div></div>
  <div className={shared.trailHeading}><strong>Your Fruitful Life 360 trail</strong><span aria-live="polite">{progress.state ? `${lessons.filter(l=>progress.done(l.slug)).length} of ${lessons.length} lessons completed` : progress.error ? "Checklist unavailable" : "Loading your saved trail…"}</span></div>
  <div className={shared.progressTrack} role="progressbar" aria-label="Saved lesson completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}><span style={{width:`${progress.percent}%`}} /></div>
  <div className={shared.route}><ol>{modules.map((module,index)=>{
   const completed=module.lessons.every(l=>progress.done(l.slug));const available=module.lessons.some(l=>progress.canVisit(l.slug));const selected=index===activeModule;
   const status=!progress.state ? progress.error ? "Unavailable" : "Loading" : completed ? "Completed" : available ? progress.state.reviewAllLessons ? "Review" : "Ready" : "Locked";
   return <li key={module.slug}><button type="button" className={`${shared.stop} ${selected?shared.current:""} ${completed?shared.completed:""}`} disabled={!available||progress.busy} aria-current={selected?"step":undefined} aria-label={`${module.title}. ${fruitfulLifeStops[index].place}. ${selected?"Current. ":""}${status}${status==="Locked"?". Complete earlier lessons to unlock.":""}`} onClick={()=>onSelect(index)}><span className={shared.marker} aria-hidden="true">{completed?"✓":"•"}</span><strong>{module.title.replace(/^Module\s+\d+:\s*/,"")}</strong><small>{selected?`Current · ${status.toLowerCase()}`:status}</small></button></li>;
  })}</ol></div>
 </nav>;
}

const fruitVerse = "But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control.";

/** These source-coordinate pages sit inside the approved physical paper. They
 * are decorative previews; the existing lessons and saved report are untouched. */
function FruitfulSceneBook({moduleIndex, learnerName}:{moduleIndex:number;learnerName?:string}) {
 const reader=useRef<HTMLDialogElement>(null);
 if (![1,2,4].includes(moduleIndex)) return null;
 const title=moduleIndex===1 ? "Fruitful Life 360 · Field Notes" : "Galatians 5:22–23";
 const open=()=>reader.current?.showModal();
 return <div className={`${styles.artwork} ${moduleIndex===4?styles.porch:""}`} data-fruit-cleanup-art={moduleIndex}>
  <div className={styles.artCanvas}>
   <svg viewBox="0 0 1200 800" className={styles.sceneSvg} aria-label={title}>
    <g role="button" tabIndex={0} aria-label={`Read the scene book: ${title}`} className={styles.bookTarget} onClick={open} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();open();}}}>
     {moduleIndex===1 ? <HutBookMount course="fruitful" title="Fruitful Life 360" learnerName={learnerName} x={437} y={528} width={355}/> : moduleIndex===2 ? <>
      <path d="M427 510L485 497L579 529L466 548Z" fill="transparent"/>
      <ProjectedScenePage corners={[[430,510],[481,500],[519,532],[468,540]]} className={styles.naturalPage} mobileText={"Love\nJoy\nPeace\nForbearance\nKindness"}><strong>Fruit of the Spirit</strong><p>Love, joy, peace, forbearance, kindness.</p><small>Galatians 5:22–23</small></ProjectedScenePage>
      <ProjectedScenePage corners={[[492,500],[539,503],[575,526],[528,533]]} className={styles.naturalPage} mobileText={"Goodness\nFaithfulness\nGentleness\nSelf-control"}><p>Goodness, faithfulness, gentleness and self-control.</p><small>Galatians 5:22–23</small></ProjectedScenePage>
     </> : <>
      <path d="M873 627L1111 649L1079 726L831 694Z" fill="transparent"/>
      <ProjectedScenePage corners={[[879,627],[981,630],[951,704],[838,691]]} className={styles.naturalPage} mobileText={"Love\nJoy\nPeace\nForbearance\nKindness"}><strong>Fruit of the Spirit</strong><p>Love, joy, peace, forbearance, kindness.</p><small>Galatians 5:22–23</small></ProjectedScenePage>
      <ProjectedScenePage corners={[[994,632],[1109,649],[1103,725],[966,708]]} className={styles.naturalPage} mobileText={"Goodness\nFaithfulness\nGentleness\nSelf-control"}><p>Goodness, faithfulness, gentleness and self-control.</p><small>Galatians 5:22–23</small></ProjectedScenePage>
     </>}
    </g>
    {moduleIndex===4&&<g className={styles.coffeeSteam} aria-hidden="true"><SceneVapour x={870} y={480} width={54} height={88}/></g>}
   </svg>
  </div>
  <dialog className={styles.bookReader} ref={reader} aria-label={title} onClick={event=>{if(event.target===event.currentTarget)reader.current?.close();}}>
   <button type="button" onClick={()=>reader.current?.close()} aria-label="Close scene book">×</button>
   <h2>{title}</h2>{moduleIndex===1 ? <>{learnerName&&<p>{learnerName}</p>}<a href="/courses/report/fruitlife-360">Open my saved report</a></> : <><p>{fruitVerse}</p><p>Against such things there is no law.</p><small>Galatians 5:22–23</small></>}
  </dialog>
 </div>;
}

export function FruitfulLifeScene({moduleIndex,open,onToggle,moduleTitle,learnerName,disabled=false}:{disabled?:boolean;moduleIndex:number;open:boolean;onToggle:()=>void;moduleTitle?:string;learnerName?:string}) {
 const stop=fruitfulLifeStops[moduleIndex];
 const label=`Continue with ${(moduleTitle || ["Welcome and Orientation","Unpacking Your Report","Fruits of the Spirit","Real Application","What’s Next"][moduleIndex]).replace(/^Module\s+\d+:\s*/, "")}`;
 if(!stop)return null;
 return <><section className={`${shared.arrival} ${styles.sceneControl}`} data-fruit-cleanup-module={moduleIndex} aria-label={`Stop: ${stop.place}`} aria-description={stop.alt}><button className="sg-workbook-toggle" type="button" disabled={disabled} aria-label={open?"Close lesson and return to current place":label} aria-expanded={open} aria-controls="sg-learning-workbook" onClick={onToggle}>{open?"Close lesson":label}</button></section>{!open&&<FruitfulSceneBook moduleIndex={moduleIndex} learnerName={learnerName}/>}</>;
}

export function FruitfulLifeResults({connected,insights,compact=false}:{connected:boolean;insights:readonly {label:string;value:string}[];compact?:boolean}) {
 return <section className="sg-assessment-connection" aria-label="Your saved Fruitful Life 360 results">
  <div className="sg-result-heading"><strong>{connected?"Assessment completed · Fruitful Life 360 report connected":"Fruitful Life 360 assessment"}</strong><a href={connected?"/courses/report/fruitlife-360":"/courses/arrival/fruitlife-360"}>{connected?"Open my report":"Open assessment"}</a></div>
  {connected && compact ? <p>{insights.find(row=>row.label==="Most Visible Fruit List")?.value || "Your most recent saved report is connected."}</p> : connected ? <><p>Your most recent saved submission. Receive it as a gentle formation mirror.</p>{insights.length>0&&<dl className="lesson-insight-list">{insights.map(row=><div key={`${row.label}-${row.value}`}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>}</> : <p>No saved report is connected. Course access and lesson availability follow your existing account permissions.</p>}
 </section>;
}
