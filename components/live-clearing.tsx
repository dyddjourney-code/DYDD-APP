"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ReviewAwareLink } from "./review-aware-link";
import s from "./live-clearing.module.css";

/** Presentation-only arrival. The original hub, requests and authorization remain unchanged. */
export function LiveClearing({ children }: { children: ReactNode }) {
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
    <div className={s.scene} aria-hidden="true">
      <div className={s.plane} data-clearing-plane>
        <picture><source media="(max-width:700px)" srcSet="/brand/live-clearing/portrait.webp"/><img className={s.art} src="/brand/live-clearing/clearing.webp" alt="" fetchPriority="high" draggable={false}/></picture>
        <div className={s.atmosphere} data-clearing-motion>
          <div className={s.firelight} data-local-firelight/>
          <div className={s.fire} data-clearing-flame><picture><source media="(max-width:700px)" srcSet="/brand/live-clearing/phone-flame.png"/><img src="/brand/live-clearing/flame.png" alt=""/></picture></div>
          <div className={s.smoke} data-clearing-smoke>{Array.from({length:6},(_,i)=><i key={i} style={{animationDelay:`${-i*1.6}s`}}/>)}</div>
          <div className={s.embers}><i/><i/></div>
          {["leaf-a","leaf-b","phone-leaf-a","phone-leaf-b"].map(name=><div key={name} className={s.plant} data-clearing-plant={name}><img className={s.repair} src={`/brand/live-clearing/${name}-repair.png`} alt=""/><img className={s.cutout} src={`/brand/live-clearing/${name}.png`} alt=""/></div>)}
        </div>
      </div>
    </div>
    <div className={s.copy}><p>There is a place for you here.</p><h1>Live Fireside</h1><p>Gather for Scripture, conversation,<br/>and the next faithful step.</p><button ref={opener} className={s.enter} onClick={()=>{setEntered(true);setOpen(true);}} aria-haspopup="dialog">Open Fireside <span aria-hidden="true">↗</span></button></div>
    <ReviewAwareLink className={s.back} href="/base-camp?scene=fireside">← Fireside</ReviewAwareLink>
    {entered&&<dialog ref={dialog} className={s.dialog} data-live-fireside-dialog aria-labelledby="live-fireside-dialog-title" onKeyDownCapture={e=>{if(e.key==="Escape"&&dialog.current?.querySelector('[role="dialog"]'))e.preventDefault();}} onCancel={e=>{e.preventDefault();if(!dialog.current?.querySelector('[role="dialog"]'))close();}}>
      <header className={s.header}><div><p>Connection for the journey</p><h2 id="live-fireside-dialog-title">Live Fireside</h2></div><button autoFocus onClick={close} aria-label="Close Fireside and return to clearing">Close <span aria-hidden="true">×</span></button></header>
      <div className={s.content} data-fireside-original>{children}<nav className={s.support} aria-label="Fireside support"><ReviewAwareLink href="/contact">Contact</ReviewAwareLink><ReviewAwareLink href="/privacy">Privacy</ReviewAwareLink><ReviewAwareLink href="/terms">Terms</ReviewAwareLink></nav></div>
    </dialog>}
  </section>;
}
