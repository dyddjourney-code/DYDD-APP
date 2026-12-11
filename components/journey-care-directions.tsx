"use client";

import { useId, useRef } from "react";

/** One help control per actual Journey CARE block, never per answer area. */
export function JourneyCareDirections() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  return <>
    <button ref={trigger} type="button" className="journey-care-help" aria-label="Help with CARE reflections" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <span aria-hidden="true">?</span>
    </button>
    <dialog ref={dialog} className="journey-care-help-dialog" aria-labelledby={titleId} onKeyDown={event => { if (event.key === "Tab") { event.preventDefault(); event.currentTarget.querySelector<HTMLButtonElement>("button")?.focus(); } }} onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <div className="journey-care-help-dialog-heading">
        <h2 id={titleId}>Your CARE reflections</h2>
        <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close CARE reflection help">Close</button>
      </div>
      <p>Take your time with the questions. Your answers and discussion reminders save together when you mark the lesson complete, choose Next, or leave the lesson—not when you pause or switch between boxes.</p>
      <p>Check for Saved. If saving fails, stay in the lesson and retry. You can edit your answers when you return and find them again in Field Notes.</p>
      <p>Discussion reminders appear only beside questions used by your active Circle. They are private reminders; your answers are never automatically sent or posted.</p>
    </dialog>
  </>;
}
