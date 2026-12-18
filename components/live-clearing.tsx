"use client";
import { SiteMap } from "./site-map";
import { SceneBack } from "./scene-back";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ReviewAwareLink } from "./review-aware-link";
import { HubNature } from "./hub-nature";
import s from "./live-clearing.module.css";

/** Presentation-only arrival. The original hub, requests and authorization remain unchanged. */
export function LiveClearing({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  // Browser-native bounded scrolling keeps the full approved source and all
  // local motion registered. No overlay or touch handler owns the gesture.
  useLayoutEffect(() => {
    const frame = scene.current;
    if (!frame) return;
    const center = () => { frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2; };
    center();
    const resize = new ResizeObserver(center); resize.observe(frame);
    return () => resize.disconnect();
  }, []);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.showModal();
    return () => { document.body.style.overflow = oldOverflow; opener.current?.focus({ preventScroll: true }); };
  }, [open]);
  function close() { dialog.current?.close(); setOpen(false); }
  return <section className={s.clearing} data-live-clearing aria-label="Live Fireside jungle clearing">
    <SceneBack label="Fireside" href="/base-camp?scene=fireside"/>
    <div ref={scene} className={s.scene} data-live-pan role="region" aria-label="Live Fireside landscape — scroll or swipe left and right to explore" tabIndex={0}>
      <div className={s.plane} data-clearing-plane aria-hidden="true">
        <picture><img className={s.art} src="/brand/live-clearing/clearing.webp" alt="" fetchPriority="high" draggable={false}/></picture>
        <div className={s.atmosphere} data-clearing-motion>
          <HubNature scene="live"/>
          <div className={s.firelight} data-local-firelight/>
          <div className={s.fire} data-clearing-flame><picture><img src="/brand/live-clearing/flame.png" alt=""/></picture></div>
          <div className={s.smoke} data-clearing-smoke>{Array.from({length:6},(_,i)=><i key={i} style={{animationDelay:`${-i*1.6}s`}}/>)}</div>
          <div className={s.embers}><i/><i/></div>
          {["leaf-a","leaf-b","vine-a"].map(name=><div key={name} className={s.plant} data-clearing-plant={name}><img className={s.repair} src={`/brand/live-clearing/${name}-repair.png`} alt=""/><img className={s.cutout} src={`/brand/live-clearing/${name}.png`} alt=""/></div>)}
        </div>
      </div>
    </div>
    <button ref={opener} className={s.enter} onClick={()=>{setEntered(true);setOpen(true);}} aria-haspopup="dialog">Open Fireside</button>
    {entered&&<dialog ref={dialog} className={s.dialog} data-live-fireside-dialog aria-labelledby="live-fireside-dialog-title" onKeyDownCapture={e=>{if(!e.currentTarget.contains(e.target as Node))return;if(e.key==="Escape"&&dialog.current?.querySelector('[role="dialog"]'))e.preventDefault();}} onCancel={e=>{if(e.target!==e.currentTarget)return;e.preventDefault();if(!dialog.current?.querySelector('[role="dialog"]'))close();}}>
      <header className={s.header}><div><p>Connection for the journey</p><h2 id="live-fireside-dialog-title">Live Fireside</h2></div><button autoFocus onClick={close} aria-label="Close Fireside and return to clearing">Close <span aria-hidden="true">×</span></button></header>
      <div className={s.content} data-fireside-original>{children}<nav className={s.support} aria-label="Fireside support"><ReviewAwareLink href="/contact">Contact</ReviewAwareLink><ReviewAwareLink href="/privacy">Privacy Policy</ReviewAwareLink><ReviewAwareLink href="/terms">Terms of Service</ReviewAwareLink><SiteMap/></nav></div>
    </dialog>}
  </section>;
}
