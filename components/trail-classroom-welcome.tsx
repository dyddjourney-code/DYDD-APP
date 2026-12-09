"use client";
import { useEffect, useState } from "react";
import styles from "./trail-classroom.module.css";
/** Display only. Profile names are never used as access or assessment evidence. */
export function useTrailLearnerName(fallback="") {
 const [name,setName]=useState(fallback);
 useEffect(()=>{const abort=new AbortController();fetch('/api/profile',{signal:abort.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{const display=data?.profile?.display_name;if(typeof display==='string'&&display.trim())setName(display.trim().slice(0,80));}).catch(()=>{});return()=>abort.abort();},[]);
 return name;
}
export function TrailClassroomWelcome({trail}:{trail:string}) {
 const name=useTrailLearnerName().split(/\s+/)[0];
 return <><div className={styles.ambient} aria-hidden="true"><div><svg viewBox="0 0 1200 675"><g className={styles.cupSteam}><path d="M319 441Q310 429 319 418T319 393"/><path d="M330 441Q340 427 331 415T330 396"/></g></svg></div></div><p className={styles.welcome}>Welcome to {trail}{name?`, ${name}`:""}</p></>;
}
