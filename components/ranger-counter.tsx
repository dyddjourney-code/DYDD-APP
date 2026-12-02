"use client";

import { useEffect, useRef, useState } from "react";
import { RangerDesk } from "./ranger-desk";
import styles from "./ranger-counter.module.css";

/** Scenic help only. Uses the existing authored FAQ, not a conversational agent. */
export function RangerCounter({ onMap }: { onMap: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else if (dialog.current?.open) dialog.current.close();
  }, [open]);
  function close() { setOpen(false); requestAnimationFrame(() => opener.current?.focus({ preventScroll: true })); }
  return <>
    <div className={styles.counterActions} data-ranger-counter>
      <button type="button" className={styles.map} onClick={onMap}>Unfold the Discovery Map <span aria-hidden="true">↗</span></button>
      <button ref={opener} type="button" className={styles.help} aria-haspopup="dialog" onClick={() => setOpen(true)}><span className={styles.eyebrow}>At the ranger’s desk</span>Find your bearings <span aria-hidden="true">→</span></button>
    </div>
    <dialog ref={dialog} className={styles.guide} data-ranger-guide aria-labelledby="ranger-counter-title" onKeyDown={e => {
      if(e.key!=="Tab")return;
      const items=[...e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]')].filter(el=>el.getClientRects().length>0);
      const first=items[0],last=items[items.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }} onCancel={e => { e.preventDefault(); e.stopPropagation(); close(); }} onClose={() => { if (open) close(); }} onClick={e => { if (e.target === e.currentTarget) { const r=e.currentTarget.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(); } }}>
      <header className={styles.header}><div><p>Ranger Desk · Quick answers</p><h2 id="ranger-counter-title">A little guidance for the trail.</h2></div><button type="button" autoFocus onClick={close} aria-label="Close Ranger guidance">Close <span aria-hidden="true">×</span></button></header>
      <div className={styles.answers}>{open && <RangerDesk unhosted/>}</div>
      <footer>Choose a question, then follow the sign when you’re ready.</footer>
    </dialog>
  </>;
}
