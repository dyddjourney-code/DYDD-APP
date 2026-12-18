"use client";
import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import artwork from "./site-map-art.json";
import styles from "./site-map.module.css";

/** Public, read-only navigation; deliberately limited to the Sandbox2 host. */
export function SiteMap() {
 const titleId=useId();
 const [enabled,setEnabled]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLButtonElement>(null);
 const router=useRouter(),params=useSearchParams();
 useEffect(()=>{setEnabled(process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT==="sandbox"&&["dydd-online-school-sandbox-2.vercel.app","localhost","127.0.0.1"].includes(location.hostname));},[]);
 function close(){dialog.current?.close();}
 if(!enabled)return null;
 return <><button ref={trigger} type="button" className={styles.trigger} aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>Site Map</button>
 {createPortal(<dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onCancel={e=>e.stopPropagation()} onClose={()=>trigger.current?.focus({preventScroll:true})} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}} onKeyDown={e=>{if(e.key==="Escape")e.stopPropagation();if(e.key!=="Tab")return;const nodes=[...e.currentTarget.querySelectorAll<HTMLElement>('button,a[href]')];const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}>
 <header className={styles.header}><h2 id={titleId}>DYDD Site Map</h2><button type="button" autoFocus onClick={close} aria-label="Close Site Map">Close ×</button></header>
 <p className={styles.hint}>Select a place or title to visit. On smaller screens, swipe across the map to explore.</p>
 <div className={styles.viewport} tabIndex={0} aria-label="Scrollable DYDD Site Map" onClick={e=>{const a=(e.target as Element).closest('a');if(!a)return;const href=a.getAttribute('href');if(!href)return;if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(href.startsWith('https:')){window.open(href,'_blank','noopener,noreferrer');return;}const url=new URL(href,location.origin);for(const name of ['review','key']){const value=params.get(name);if(value)url.searchParams.set(name,value);}close();router.push(url.pathname+url.search+url.hash);}} dangerouslySetInnerHTML={{__html:artwork}}/>
 </dialog>,document.body)}</>;
}
