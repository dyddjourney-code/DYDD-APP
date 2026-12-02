"use client";
import { useEffect,useId,useRef,useState } from "react";
import Link from "next/link";
import type { ArrivalStatus } from "./base-camp-arrival";
import styles from "./field-kit-journal.module.css";
/** Scene review never mounts the server-authorized personal route. */
export function FieldKitJournal({arrivalStatus,onClose}:{arrivalStatus:ArrivalStatus|null;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();const [loaded,setLoaded]=useState(false);const [expired,setExpired]=useState(false);
 const personal=!expired&&(arrivalStatus==="verified"||arrivalStatus==="unverified");
 useEffect(()=>{const d=ref.current;if(!d)return;d.showModal();const before=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{d.close();document.body.style.overflow=before;};},[]);
 return <dialog ref={ref} className={styles.dialog} data-fieldkit-journal aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}>
  <header className={styles.header}><div><p>Discovery Center · Personal journal</p><h2 id={id}>Your Field Kit</h2></div><button type="button" aria-label="Close journal and return to Field Kit table" onClick={onClose} autoFocus>×</button></header>
  {personal?<div className={styles.personal}>{!loaded&&<p className={styles.loading} role="status">Opening your saved discoveries…</p>}<iframe title="Your saved Field Kit reports, reflections and course actions" src="/field-kit?journal=1" onLoad={event=>{
    setLoaded(true);const frame=event.currentTarget;
    try{
     if(frame.contentWindow?.location.pathname!=="/field-kit"){setExpired(true);return;}
     const doc=frame.contentDocument;
     doc?.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();onClose();}});
     // Existing downloads retain their new-tab behavior. Course/workbook links
     // leave the journal at top level, never nest the whole app in the book.
     doc?.addEventListener("click",e=>{const anchor=(e.target as Element).closest?.("a[href]") as HTMLAnchorElement|null;
      if(!anchor||anchor.target==="_blank"||anchor.hasAttribute("download")||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();e.stopPropagation();window.location.assign(anchor.href);
     },true);
    }catch{setExpired(true);}
   }}/></div>:<div className={styles.spread}>
   <section><p className={styles.eyebrow}>Saved discoveries</p><h3>A place for what you bring back.</h3><p>Your assessment reports, scores and dated reflections belong here. Sign in to open your own saved Field Kit.</p><p className={styles.note}>{expired?"Your session has ended. Sign in again to reopen your saved discoveries.":"No personal records are shown in the scene review."}</p></section>
   <section><p className={styles.eyebrow}>Your next page</p><h3>Return to your discoveries</h3><p>Your existing reports, downloads and course workbook stay together, with earlier reflections intact.</p><Link className={styles.action} href="/login?next=%2Fbase-camp%3Fscene%3Dfieldkit%26book%3Dopen">Sign in to your Field Kit →</Link><button className={styles.return} onClick={onClose}>Return to the table</button></section>
  </div>}
 </dialog>;
}
