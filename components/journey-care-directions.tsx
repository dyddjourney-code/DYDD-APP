"use client";

import { useId, useRef } from "react";
import { CareLantern } from "@/components/care-lantern";

/** One help control per actual Journey CARE block, never per answer area. */
export function JourneyCareDirections({ pathfinder = false }: { pathfinder?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  return <>
    <div className={`journey-workbook-top-slice${pathfinder ? " pathfinder" : ""}`}>
      {pathfinder ? <p className="journey-pathfinder-sign">NICHE PATHFINDER</p> : <div className="journey-care-badges" aria-label="C.A.R.E.">{["C", "A", "R", "E"].map(letter => <span key={letter}>{letter}<small>.</small></span>)}</div>}
    <button ref={trigger} type="button" className="journey-care-help" aria-label={pathfinder ? "Pathfinder Guide" : "CARE Guide"} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      {pathfinder ? <svg aria-hidden="true" viewBox="0 0 24 28" width="22" height="26" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3v23M3 5h14l4 4-4 4H3V5Zm18 10H7l-4 4 4 4h14v-8Z" /></svg> : <CareLantern />}<span>{pathfinder ? "Pathfinder Guide" : "CARE Guide"}</span>
    </button>
    </div>
    <dialog ref={dialog} className="journey-care-help-dialog" aria-labelledby={titleId} onKeyDown={event => { if (event.key !== "Tab") return; const controls = [...event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]")]; const first = controls[0], last = controls.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }} onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <div className="journey-care-help-dialog-heading">
        <h2 id={titleId}>{pathfinder ? "Your Pathfinder reflections" : "Your CARE reflections"}</h2>
        <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label={pathfinder ? "Close Pathfinder guide" : "Close CARE guide"}>Close</button>
      </div>
      <p>Take your time with the questions. Your answers and discussion reminders save together when you mark the lesson complete, choose Next, or leave the lesson—not when you pause or switch between boxes.</p>
      <p>Check for Saved. If saving fails, stay in the lesson and retry. You can edit your answers when you return and find them again in Field Notes.</p>
      {pathfinder ? <p>Review these same saved answers in Field Notes. <a href="/pathfinder">Open Pathfinder</a> to gather editable snapshots into separate declarations. Save those documents with Save draft; editing a declaration never changes these original answers.</p> : null}
      <p>Discussion reminders appear only beside questions used by your active Circle. They are private reminders; your answers are never automatically sent or posted.</p>
    </dialog>
  </>;
}
