"use client";

import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import styles from "./chapel-scene.module.css";

type View = "room" | "left" | "right";
const panels = {
  left: ["Created", "Lost", "Found"],
  right: ["Workmanship", "Peace", "Doubts"],
} as const;
const descriptions = {
  room: "A warm timber chapel with six luminous biblical stained-glass windows, the original wooden cross and mountain views, armchairs, benches, and a pottery prayer bowl on the front-right log",
  left: "Three front-on stained-glass windows in the timber chapel: Created, the beauty of creation; Lost, the shepherd carrying his sheep; Found, the father embracing his prodigal son",
  right: "Three front-on stained-glass windows in the timber chapel: Workmanship, grace and good works; Peace, Jesus calming the storm; Doubts, Thomas meeting the risen Jesus",
};

/** Sandbox2 presentation only. Placeholder actions have no media or persistence. */
export function ChapelScene({ onReturn, returnTitle, headingRef }: {
  onReturn: () => void;
  returnTitle: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const params = useSearchParams();
  const wall = params.get("wall");
  const view: View = wall === "left" || wall === "right" ? wall : "room";
  const frame = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const previous = useRef<View>(view);
  const [placeholder, setPlaceholder] = useState("");

  function navigate(next: View) {
    const url = new URL(location.href);
    if (next === "room") url.searchParams.delete("wall");
    else url.searchParams.set("wall", next);
    history.pushState(null, "", url.pathname + url.search + url.hash);
  }
  function leave() {
    const url = new URL(location.href);
    url.searchParams.delete("wall");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
    onReturn();
  }
  function prepare(title: string, button: HTMLButtonElement) {
    opener.current = button;
    setPlaceholder(title);
    dialog.current?.showModal();
  }
  useLayoutEffect(() => {
    const center = () => {
      if (frame.current && plane.current) frame.current.scrollLeft = (plane.current.offsetWidth - frame.current.clientWidth) / 2;
    };
    center();
    window.addEventListener("resize", center);
    if (previous.current !== view) {
      headingRef.current?.focus({ preventScroll: true });
      previous.current = view;
    }
    return () => window.removeEventListener("resize", center);
  }, [view, headingRef]);

  return <div className={styles.chapel} data-chapel-view={view}>
    <div ref={frame} className={styles.frame} data-scene-frame data-chapel>
      <div ref={plane} className={`${styles.plane} ${view === "room" ? styles.room : styles.wall}`} data-scene-plane>
        <img className={styles.art} src={`/brand/chapel/${view === "room" ? "chapel-complete" : `${view}-windows`}.webp`} alt={descriptions[view]} width={view === "room" ? 1672 : 1536} height={view === "room" ? 941 : 1024} fetchPriority="high" draggable={false}/>
        {view === "room" ? <>
          <button type="button" className={`${styles.side} ${styles.left}`} aria-label="View Created, Lost and Found windows" onClick={() => navigate("left")}><span aria-hidden="true">‹</span></button>
          <button type="button" className={`${styles.side} ${styles.right}`} aria-label="View Doubts, Peace and Workmanship windows" onClick={() => navigate("right")}><span aria-hidden="true">›</span></button>
          <button type="button" className={`${styles.play} ${styles.crossPlay}`} aria-label="Play beneath the cross" aria-haspopup="dialog" onClick={e => prepare("Chapel", e.currentTarget)}><span className={styles.triangle} aria-hidden="true"/></button>
          <button type="button" className={styles.prayer} aria-haspopup="dialog" onClick={e => prepare("Prayer Requests", e.currentTarget)}>Prayer Requests</button>
        </> : <div aria-label="Stained-glass windows">
          {panels[view].map((title, index) => <div key={title} className={styles.window} style={{left:`${[332,768,1206][index]/1536*100}%`}} data-chapel-window={title}>
            <h2>{title}</h2>
            <button type="button" className={styles.play} aria-label={`Play ${title}`} aria-haspopup="dialog" onClick={e => prepare(title, e.currentTarget)}><span className={styles.triangle} aria-hidden="true"/></button>
          </div>)}
        </div>}
      </div>
    </div>
    <h1 ref={headingRef} tabIndex={-1} id="adventure-title" className={styles.srOnly}>{view === "room" ? "Chapel" : view === "left" ? "Created, Lost, Found" : "Workmanship, Peace, Doubts"}</h1>
    <nav className={styles.navigation} aria-label="Chapel navigation">
      <button type="button" data-chapel-back onClick={() => view === "room" ? leave() : navigate("room")}>← Back to {view === "room" ? returnTitle : "chapel"}</button>
      {view === "room" && <div className={styles.mobileSides}>
        <button type="button" aria-label="View Created, Lost and Found windows" onClick={() => navigate("left")}>‹</button>
        <button type="button" aria-label="View Doubts, Peace and Workmanship windows" onClick={() => navigate("right")}>›</button>
      </div>}
    </nav>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="chapel-placeholder-title" aria-describedby="chapel-placeholder-note" onKeyDown={e => {if(e.key === "Tab"){e.preventDefault();e.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();}}} onClose={() => opener.current?.focus({preventScroll:true})} onClick={e => {if(e.target === e.currentTarget) {const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();}}}>
      <h2 id="chapel-placeholder-title">{placeholder}</h2>
      <p id="chapel-placeholder-note">Coming soon.</p>
      <button type="button" autoFocus onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  </div>;
}
