"use client";
import { ReviewAwareLink } from "./review-aware-link";
import styles from "./scene-back.module.css";

/** Scene-level parent navigation; independent of the artwork's pan/zoom plane. */
export function SceneBack({label,href,onClick,fixed=false}:{label:string;href?:string;onClick?:()=>void;fixed?:boolean}) {
 const props={className:`${styles.back} ${fixed?styles.fixed:""}`,"aria-label":`Back to ${label}`,title:`Back to ${label}`,"data-scene-back":label};
 const arrow=<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 5-7 7 7 7M3 12h18"/></svg>;
 return href?<ReviewAwareLink {...props} href={href}>{arrow}</ReviewAwareLink>:<button {...props} type="button" onClick={onClick}>{arrow}</button>;
}
