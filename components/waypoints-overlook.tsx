"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import s from "./waypoints-overlook.module.css";

/** Artwork layers are registered to the source plane; no data or account effects. */
export function WaypointsAtmosphere() {
  const [mounted,setMounted]=useState(false);
  const [preference,setPreference]=useState<boolean|null>(null);
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{setMounted(true);const media=matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[]);
  const playing=preference??!reduced;
  return <>
    <div className={s.atmosphere} data-waypoints-atmosphere data-wind={playing?"on":"off"} aria-hidden="true">
      <div className={s.sky}><i className={s.cloud}/><i className={`${s.cloud} ${s.cloudBehind}`}/></div>
      <img className={s.leaves} src="/brand/waypoints/leaves.webp" alt="" draggable={false}/><img className={`${s.leaves} ${s.trees}`} src="/brand/waypoints/trees.webp" alt="" draggable={false}/><div className={s.grasses}>{Array.from({length:7},(_,i)=><img key={i} data-wind-strip={i} className={s.grass} src={`/brand/waypoints/grass-${i}.webp`} alt="" draggable={false} style={{"--wind-delay":`${-12+i*.38}s`} as CSSProperties}/>)}</div>
    </div>
    {mounted&&createPortal(<button type="button" className={s.motionToggle} aria-pressed={playing} onClick={()=>setPreference(!playing)}>{playing?"Pause breeze":"Play breeze"}</button>,document.body)}
  </>;
}

/** The iframe mounts the original server route, preserving its authorization,
 * personalization, Friday release logic, archive and subscription endpoints. */
export function WaypointsBook({ onClose, children, signedIn=true }: { onClose:()=>void; children?:ReactNode; signedIn?:boolean }) {
  const dialog=useRef<HTMLDialogElement>(null);
  const frame=useRef<HTMLIFrameElement>(null);
  const close=useRef(onClose);close.current=onClose;
  const [loaded,setLoaded]=useState(false);
  const params=useSearchParams();
  const query=new URLSearchParams(params.toString());query.delete("scene");query.delete("book");query.set("view","book");
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;document.body.style.overflow="hidden";
    dialog.current?.showModal();
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();close.current();}};
    const iframe=frame.current;
    const attach=()=>{try{iframe?.contentWindow?.addEventListener("keydown",key);}catch{/* same-origin fallback remains available above the frame */}};
    iframe?.addEventListener("load",attach);
    return()=>{document.body.style.overflow=overflow;iframe?.removeEventListener("load",attach);try{iframe?.contentWindow?.removeEventListener("keydown",key);}catch{}previous?.focus({preventScroll:true});};
  },[]);
  return <dialog ref={dialog} className={s.book} data-waypoints-book aria-labelledby="waypoints-book-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}>
    <header className={s.bookHeader}><div><p>Pause, breathe, and keep walking.</p><h2 id="waypoints-book-title">Waypoints</h2></div><button autoFocus type="button" onClick={onClose} aria-label="Close Waypoints and return to overlook">Close <span aria-hidden="true">×</span></button></header>
    {children?<div className={s.pages}>{children}</div>:!signedIn?<div className={s.signIn}><h3>Your weekly pause awaits.</h3><p>Sign in to read your Waypoints and revisit the archive.</p><a href="/login?next=%2Fbase-camp%3Fscene%3Dwaypoints%26book%3Dopen">Sign in to open Waypoints</a></div>:<div className={s.frameWrap}>{!loaded&&<p className={s.loading} role="status">Opening your Waypoints…</p>}<iframe ref={frame} className={s.libraryFrame} title="Waypoints readings, archive, search and weekly subscription" src={`/waypoints?${query}`} onLoad={()=>setLoaded(true)}/></div>}
  </dialog>;
}

export function WaypointsLanding({children}:{children:ReactNode}) {
  const params=useSearchParams();
  const [open,setOpen]=useState(params.get("book")==="open");
  const pushed=useRef(false);
  useEffect(()=>setOpen(params.get("book")==="open"),[params]);
  function openBook(){const url=new URL(location.href);url.searchParams.set("book","open");pushed.current=true;history.pushState(null,"",url.pathname+url.search);setOpen(true);}
  function closeBook(){setOpen(false);if(pushed.current){pushed.current=false;history.back();}else{const url=new URL(location.href);url.searchParams.delete("book");history.replaceState(null,"",url.pathname+url.search);}}
  return <section className={s.landing} aria-label="Waypoints hillside overlook">
    <div className={s.landscape}><img src="/brand/waypoints/overlook.webp" alt="A quiet hillside rest stop with a roofed three-sided shelter and bench, an old cold fire ring and a continuing trail toward Discover Your Divine Design peak"/><WaypointsAtmosphere/></div>
    <h1 className={s.srOnly}>Waypoints</h1><button className={s.open} onClick={openBook} aria-haspopup="dialog">Open Waypoints</button>
    {open&&<WaypointsBook onClose={closeBook}>{children}</WaypointsBook>}
  </section>;
}
