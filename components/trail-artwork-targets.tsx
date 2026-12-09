"use client";
import type { CourseModule } from "@/lib/courses/course-catalog";
import type { CourseProgress } from "./course-progress";
import styles from "./trail-artwork-targets.module.css";
/** Coordinates trace the existing artwork, not a separate completion model. */
export function TrailArtworkTargets({modules,progress,activeModule,onSelect,points,viewBox}:{modules:readonly CourseModule[];progress:CourseProgress;activeModule:number;onSelect:(index:number)=>void;points:readonly (readonly [number,number])[];viewBox:string}) {
 return <svg className={styles.targets} viewBox={viewBox} role="group" aria-label="Module places on the trail map">{modules.map((module,index)=>{
  const point=points[index];if(!point)return null;
  const available=module.lessons.some(lesson=>progress.canVisit(lesson.slug))&&!progress.busy;
  const done=module.lessons.every(lesson=>progress.done(lesson.slug));
  const status=!progress.state ? progress.error ? "Unavailable" : "Loading" : done ? "Completed" : available ? progress.state.reviewAllLessons ? "Review" : "Ready" : "Locked";
  return <g key={module.slug} className={styles.target} role="button" tabIndex={available?0:undefined} aria-disabled={!available} aria-current={index===activeModule?"step":undefined} aria-label={`${module.title}. ${status}`} onClick={()=>{if(available)onSelect(index);}} onKeyDown={event=>{if(available&&(event.key==="Enter"||event.key===" ")){event.preventDefault();onSelect(index);}}}>
   <circle cx={point[0]} cy={point[1]} r="30" style={{fill:"transparent",stroke:"none"}}/><circle cx={point[0]} cy={point[1]} r="23"/><text x={point[0]} y={point[1]+5} textAnchor="middle">{done?"✓":index+1}</text>
  </g>;
 })}</svg>;
}
