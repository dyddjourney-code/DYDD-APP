"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** The full trail is always available, without putting a course-long menu before the lesson. */
export function CourseTrailNavigation({ children, current, position, total, completed, immersive = true }: {
  children: ReactNode; current: string; position: number; total: number; completed: number; immersive?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => { if (immersive) setReady(true); }, [immersive]);
  if (!immersive) return <>{children}</>;
  return <div className="course-wayfinder">
    <div className="course-location"><span>YOUR TRAIL · {position} / {total}</span><strong>{current.replace(/^Module\s+\d+:\s*/i, "")}</strong></div>
    <button type="button" className="course-map-opener" disabled={!ready} aria-busy={!ready} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Course Outline</button>
    <div className="course-route-progress" role="progressbar" aria-label="Lessons completed" aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}><span style={{ width: `${completed / total * 100}%` }} /></div>
    <dialog ref={dialog} className="course-map-dialog" aria-labelledby={titleId} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <header className="course-map-header"><div><p>Course Outline</p><h2 id={titleId}>Modules &amp; lessons</h2><span>{completed} of {total} lessons completed</span></div><button type="button" aria-label="Close Course Outline" onClick={() => dialog.current?.close()}>×</button></header>
      <div onClick={event => { const target = event.target as HTMLElement; if (target.closest('ol button:not(:disabled)')) dialog.current?.close(); }}>{children}</div>
    </dialog>
  </div>;
}

/** Reader sections are visible in the document; movement lives at the lesson end. */
export function LessonPacing(_props: { lessonKey: string; hasAudio?: boolean }) {
  return null;
}
