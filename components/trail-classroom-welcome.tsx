"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./trail-classroom.module.css";
import { useNaturalLampFlicker } from "./use-natural-lamp-flicker";
/** Display only. Profile names are never used as access or assessment evidence. */
export function useTrailLearnerName(fallback="") {
 const validName=(value:unknown)=>typeof value==="string" && !value.includes("@") && !/^(learner|review|anonymous|guest)$/i.test(value.trim()) ? value.trim().slice(0,80) : "";
 const [name,setName]=useState(validName(fallback));
 useEffect(()=>{const abort=new AbortController();fetch('/api/profile',{signal:abort.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{const display=data?.profile?.display_name;const profileName=validName(display), authName=validName(fallback);if(profileName)setName(profileName.includes(" ")||!authName.includes(" ")?profileName:authName);}).catch(()=>{});return()=>abort.abort();},[]);
 return name;
}
export function TrailClassroomWelcome({trail:_trail}:{trail:string}) {
 const ambient=useRef<HTMLDivElement>(null);
 useNaturalLampFlicker(ambient,`discovery-classroom:${_trail}`,true,true);
 const cover = _trail.includes("DesignID") ? ["designid", "DesignID"] : _trail.includes("DesignPD") ? ["designpd", "DesignPD"] : _trail.includes("Spiritual") ? ["spiritual-gifts", "Spiritual Gifts"] : _trail.includes("Fruit") ? ["fruitlife-360", "Fruitful Life 360"] : ["journey", "DYDD Journey"];
 const name=useTrailLearnerName().split(/\s+/)[0];
 return <><div ref={ambient} className={styles.ambient} data-discovery-classroom aria-hidden="true"><div><picture className={styles.bookPersonalization} data-classroom-book={cover[0]} data-book-title={cover[1]}><source media="(max-width:600px)" srcSet={`/brand/trail-world/classroom-books/${cover[0]}-mobile.png`} /><img src={`/brand/trail-world/classroom-books/${cover[0]}.png`} alt="" /></picture><i className={`${styles.lampGlass} ${styles.lampOne}`} data-candlelight="classroom-left"/><i className={`${styles.lampGlass} ${styles.lampTwo}`} data-candlelight="classroom-shelf"/><span className={styles.windowButterfly}><svg viewBox="0 0 30 24"><g className={styles.leftWing}><path d="M15 13C2 -4 -4 5 4 14C-1 23 10 26 15 14" fill="#cf9d4f" stroke="#483622" strokeWidth="1.2"/><path d="M13 12L4 6M13 15L6 20" stroke="#6a4b28" strokeWidth=".8"/></g><g className={styles.rightWing}><path d="M15 13C28 -4 34 5 26 14C31 23 20 26 15 14" fill="#deb267" stroke="#483622" strokeWidth="1.2"/><path d="M17 12L26 6M17 15L24 20" stroke="#6a4b28" strokeWidth=".8"/></g><path d="M15 8V21M15 9L12 5M15 9L18 5" stroke="#3c3022" strokeWidth="1.1" fill="none"/></svg></span><div className={styles.cupVapour}>{[0,1,2].map(i=><img key={i} src="/brand/trail-nature/classroom-cup-vapour.png" alt="" style={{animationDelay:`${-i*2.3}s`}}/>)}</div><p className={styles.welcome}>Welcome{name?`, ${name}`:""}</p></div></div></>;
}
