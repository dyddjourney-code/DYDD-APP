"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RangerDesk } from "./ranger-desk";
import styles from "./ranger-counter.module.css";

export function RangerPortrait() {
  return <img className={styles.deedee} data-deedee src="/brand/adventure/ranger/deedee.webp" alt="Deedee, your ranger, welcoming you from behind the desk" width={270} height={360} draggable={false}/>;
}

/** A physical rear display; the authored answers remain in RangerDesk. */
export function RangerCounter({ onMap }: { onMap: () => void }) {
  const anchor = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState("parked");
  useLayoutEffect(() => {
    const target = anchor.current, board = dialog.current;
    if (!target || !board) return;
    const position = () => {
      const r = target.getBoundingClientRect();
      for (const [name, value] of Object.entries({ left: r.left, top: r.top, width: r.width, height: r.height })) {
        const property = `--board-${name}`, next = `${value}px`;
        if (board.style.getPropertyValue(property) !== next) board.style.setProperty(property, next);
      }
    };
    // The scene's arrival scale changes viewport bounds without resizing the
    // anchor. Remeasure before opening, then follow transforms while visible;
    // otherwise the first board keeps the arrival scale until a FAQ scroll.
    position();
    let frame = 0;
    const follow = () => { position(); frame = requestAnimationFrame(follow); };
    if (open) frame = requestAnimationFrame(follow);
    const observer = new ResizeObserver(position);
    observer.observe(target);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", position); window.removeEventListener("scroll", position, true); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const board = dialog.current;
    if (!board?.open) board?.showModal();
    let inner = 0;
    const frame = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setPhase("ready")); });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(inner); };
  }, [open]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function close() {
    if (phase === "leaving") return;
    setPhase("leaving");
    const finish = () => { dialog.current?.close(); setOpen(false); setPhase("parked"); opener.current?.focus({ preventScroll: true }); };
    timer.current = setTimeout(finish, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 480);
  }
  return <>
    <div ref={anchor} className={styles.boardAnchor} aria-hidden="true"/>
    <div className={styles.counterActions} data-ranger-counter>
      <button type="button" className={styles.map} onClick={onMap}>Unfold the Discovery Map <span aria-hidden="true">↗</span></button>
      <button ref={opener} type="button" className={styles.help} aria-haspopup="dialog" aria-expanded={open} onClick={() => { setPhase("parked"); setOpen(true); }}>Ask the Ranger</button>
    </div>
    <dialog ref={dialog} className={styles.guide} data-ranger-guide data-phase={phase} aria-labelledby="ranger-counter-title" onKeyDown={e => {
      if(e.key!=="Tab")return;
      const items=[...e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]')].filter(el=>el.getClientRects().length>0);
      const first=items[0],last=items[items.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }} onCancel={e => { e.preventDefault(); e.stopPropagation(); close(); }} onClick={e => {
      if(e.target !== e.currentTarget)return;
      const r=e.currentTarget.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    }}>
      <img className={styles.frame} src="/brand/adventure/ranger/board-frame.webp" alt="" aria-hidden="true" draggable={false}/>
      <span className={styles.supportLeft} aria-hidden="true"/><span className={styles.supportRight} aria-hidden="true"/>
      <div className={styles.slate}>
        <header className={styles.header}><h2 id="ranger-counter-title">Ask the Ranger</h2><button type="button" autoFocus onClick={close} aria-label="Close Ranger guidance">Close <span aria-hidden="true">×</span></button></header>
        <div className={styles.answers}>{open && <RangerDesk unhosted/>}</div>
        <footer><span>10 questions · Scroll to explore.</span><button type="button" onClick={close}>Back to the desk <span aria-hidden="true">→</span></button></footer>
      </div>
    </dialog>
  </>;
}
