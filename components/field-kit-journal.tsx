"use client";
import { useEffect,useId,useRef,useState } from "react";
import Link from "next/link";
import type { ArrivalStatus } from "./base-camp-arrival";
import { trailDefinitions } from "@/lib/trails/catalog";
import styles from "./field-kit-journal.module.css";
const reviewPages = [
 {name:"DYDD Journey", description:"Collect your reflections on identity, design, gifting, and purpose—and return to them as you shape your niche.", courseSlug:"discover-your-divine-design", courseHref:"/journey"},
 ...trailDefinitions,
];
function ReviewJournal({expired,onClose}:{expired:boolean;onClose:()=>void}) {
 const [page,setPage]=useState(0);const current=reviewPages[page];const panel=useRef<HTMLDivElement>(null);
 const select=(next:number)=>{setPage(next);panel.current?.scrollTo({top:0});};
 return <div className={styles.review}>
  <p className={styles.reviewNotice}>{expired?"Your session has ended. Sign in again to see saved discoveries.":"Journal review · Browse every page. Sign in to see your saved discoveries."}</p>
  <nav className={styles.tabs} aria-label="Journal sections">{reviewPages.map((item,index)=><button key={item.courseSlug} type="button" aria-current={page===index?"page":undefined} onClick={()=>select(index)}>{item.name}</button>)}</nav>
  <div ref={panel} className={styles.spread} data-journal-review-page={current.courseSlug} aria-live="polite">
   <section><p className={styles.eyebrow}>{current.name} · Reports &amp; discoveries</p><h3>{current.name}</h3><p>{current.description}</p><p className={styles.note}>{page===0?"Journey discoveries are gathered from your connected trail reports.":"Your saved assessment report and its original scores appear here when you sign in."} No personal records are loaded in this review.</p><h4>Reports &amp; downloads</h4><p>Sign in to check your saved reports. There are no reports or downloads to display in this signed-out review.</p></section>
   <section><p className={styles.eyebrow}>Course reflections</p><h3>Your personal workbook</h3><p>Your current answers and earlier dated reflection rounds belong on this page. No reflection history is loaded while signed out.</p><p className={styles.note}>Saved reports, downloads, reflection history and course actions are available after sign-in. This review does not create or save anything.</p><Link className={styles.action} href="/login?next=%2Fbase-camp%3Fscene%3Dfieldkit%26book%3Dopen">Sign in to your Field Kit →</Link><button type="button" className={styles.return} onClick={onClose}>Return to the table</button></section>
  </div>
  <nav className={styles.pagination} aria-label="Journal pages"><button type="button" disabled={page===0} onClick={()=>select(page-1)}>← Previous</button><span>Page {page+1} of {reviewPages.length}</span><button type="button" disabled={page===reviewPages.length-1} onClick={()=>select(page+1)}>Next →</button></nav>
 </div>;
}
/** Same-origin server authorization is authoritative; a denied session shows an honest review. */
export function FieldKitJournal({arrivalStatus,onClose}:{arrivalStatus:ArrivalStatus|null;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),frameRef=useRef<HTMLIFrameElement>(null),wired=useRef(new WeakSet<Document>()),id=useId();const [loaded,setLoaded]=useState(false);const [expired,setExpired]=useState(false);
 // The protected same-origin route, not a cached layout projection, decides
 // whether the current cookie session can read personal records.
 const personal=!expired;
 useEffect(()=>{const d=ref.current;if(!d)return;d.showModal();const before=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{d.close();document.body.style.overflow=before;};},[]);
 function inspectFrame(frame:HTMLIFrameElement){
    if(frame.contentWindow?.location.href==="about:blank")return;
    setLoaded(true);
    try{
     if(frame.contentWindow?.location.pathname!=="/field-kit"){setExpired(true);return;}
     const doc=frame.contentDocument;
     if(!doc||wired.current.has(doc))return;wired.current.add(doc);
     doc?.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();onClose();}});
     // Existing downloads retain their new-tab behavior. Course/workbook links
     // leave the journal at top level, never nest the whole app in the book.
     doc?.addEventListener("click",e=>{const anchor=(e.target as Element).closest?.("a[href]") as HTMLAnchorElement|null;
      if(!anchor||anchor.target==="_blank"||anchor.hasAttribute("download")||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();e.stopPropagation();window.location.assign(anchor.href);
     },true);
    }catch{setExpired(true);}

 }
 // A fast same-origin document can finish before React hydrates the SSR iframe.
 // Inspect the already-loaded document as well as future load events.
 useEffect(()=>{const frame=frameRef.current;if(personal&&frame?.contentDocument?.readyState==="complete")inspectFrame(frame);},[personal]);
 return <dialog ref={ref} className={styles.dialog} data-fieldkit-journal aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}}>
  <header className={styles.header}><div><p>Discovery Center · Personal journal</p><h2 id={id}>Your Field Kit</h2></div><button type="button" aria-label="Close journal and return to Field Kit table" onClick={onClose} autoFocus>×</button></header>
  {personal?<div className={styles.personal}>{!loaded&&<p className={styles.loading} role="status">Opening your saved discoveries…</p>}<iframe title="Your saved Field Kit reports, reflections and course actions" src="/field-kit?journal=1" ref={frameRef} onLoad={event=>inspectFrame(event.currentTarget)}/></div>:<ReviewJournal expired={expired&&(arrivalStatus==="verified"||arrivalStatus==="unverified")} onClose={onClose}/>}
 </dialog>;
}
