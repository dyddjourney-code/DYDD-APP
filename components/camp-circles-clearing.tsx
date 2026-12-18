"use client";
import { SiteMap } from "./site-map";
import { SceneBack } from "./scene-back";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import { ReviewAwareLink } from "./review-aware-link";
import s from "./camp-circles-clearing.module.css";

/** Presentation only. Every Circle route renders its original server/client
 * children here; membership, consent, purchases and APIs retain their gates. */
export function CampCirclesClearing({children}:{children:ReactNode}) {
  const pathname=usePathname();
  const scene=useRef<HTMLDivElement>(null);
  // One native scroll plane keeps artwork and atmosphere registered while a
  // phone explores the complete landscape, as in Waypoints / Live Fireside.
  useLayoutEffect(()=>{
    const frame=scene.current;
    if(!frame)return;
    const center=()=>{frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;};
    center();
    const resize=new ResizeObserver(center);resize.observe(frame);
    return()=>resize.disconnect();
  },[]);
  const [open,setOpen]=useState(pathname!=="/camp-circle");
  const [entered,setEntered]=useState(open);
  const dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(pathname!=="/camp-circle"){setEntered(true);setOpen(true);}},[pathname]);
  useEffect(()=>{
    if(!open)return;
    const overflow=document.body.style.overflow;document.body.style.overflow="hidden";
    if(!dialog.current?.open)dialog.current?.showModal();
    return()=>{document.body.style.overflow=overflow;opener.current?.focus({preventScroll:true});};
  },[open]);
  function close(){dialog.current?.close();setOpen(false);}
  function dialogKey(e:KeyboardEvent<HTMLDialogElement>){
    if(!e.currentTarget.contains(e.target as Node))return;
    const nested=dialog.current?.querySelector<HTMLElement>('[role="dialog"]');
    if(e.key==="Escape"&&nested){e.preventDefault();return;}
    if(e.key!=="Tab")return;
    const scope=nested??dialog.current;
    const controls=Array.from(scope?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')??[]).filter(node=>node.getClientRects().length>0);
    const first=controls[0],last=controls.at(-1),active=document.activeElement;
    // The inner legacy capacity dialog initially focuses its own -1 container.
    // Contain that initial Shift+Tab as well as both ordinary modal boundaries.
    if(e.shiftKey&&(active===first||active===scope||!scope?.contains(active))){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&(active===last||!scope?.contains(active))){e.preventDefault();first?.focus();}
  }
  return <section className={s.clearing} data-camp-circles-clearing aria-label="Camp Circles river plateau">
    <SceneBack label="Fireside" href="/base-camp?scene=fireside"/>
    <div ref={scene} className={s.scene} data-circles-pan role="region" aria-label="Camp Circles landscape — scroll or swipe left and right to explore" tabIndex={0}><div className={s.plane} data-circles-plane aria-hidden="true">
      <picture><img className={s.art} src="/brand/camp-circles/plateau.webp" alt="" fetchPriority="high" draggable={false}/></picture>
      <div className={s.atmosphere} data-circles-motion>
        <div className={s.firelight}/>
        <div className={s.fire} data-circles-flame><picture><img src="/brand/camp-circles/flame.png" alt=""/></picture></div>
        <div className={s.smoke} data-circles-smoke>{Array.from({length:5},(_,i)=><i key={i} style={{animationDelay:`${-i*2.1}s`}}/>)}</div>
        <div className={s.river} data-river-flow="right-to-left"><div className={s.riverSurface}/></div>
        {["leaf-a","leaf-b"].map(name=><div key={name} className={s.plant} data-circles-plant={name}><img className={s.repair} src={`/brand/camp-circles/${name}-repair.png`} alt=""/><img className={s.cutout} src={`/brand/camp-circles/${name}.png`} alt=""/></div>)}
      </div>
    </div></div>
    <button ref={opener} className={s.enter} onClick={()=>{setEntered(true);setOpen(true);}} aria-haspopup="dialog">Open Camp Circles</button>
    {entered&&<dialog ref={dialog} className={s.dialog} data-camp-circles-dialog aria-labelledby="camp-circles-dialog-title" onKeyDownCapture={dialogKey} onCancel={e=>{if(e.target!==e.currentTarget)return;e.preventDefault();if(!dialog.current?.querySelector('[role="dialog"]'))close();}}>
      <header className={s.header}><h2 id="camp-circles-dialog-title">Camp Circles</h2><button autoFocus onClick={close} aria-label="Close Camp Circles and return to clearing">Close <span aria-hidden="true">×</span></button></header>
      <div className={s.content} data-circles-original>{children}{pathname!=="/camp-circle"&&<nav className={s.support} aria-label="Camp Circles support"><ReviewAwareLink href="/contact">Contact</ReviewAwareLink><ReviewAwareLink href="/privacy">Privacy Policy</ReviewAwareLink><ReviewAwareLink href="/terms">Terms of Service</ReviewAwareLink><SiteMap/></nav>}</div>
    </dialog>}
  </section>;
}
