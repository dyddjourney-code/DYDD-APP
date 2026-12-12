"use client";

import { useRef, useState } from "react";
import styles from "./ranger-welcome.module.css";

/** Optional welcome: the station never waits for the video to download. */
export function RangerWelcome() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);
  function close() { video.current?.pause(); dialog.current?.close(); }
  return <>
    <button ref={opener} type="button" className={styles.plaque} data-ranger-welcome aria-label="Play Ranger’s Welcome — A quick look around" aria-haspopup="dialog" onClick={() => {setOpened(true);dialog.current?.showModal();}}><img src="/brand/environments/ranger-approved-welcome-plaque.png" alt="" width={255} height={231} draggable={false}/></button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="ranger-welcome-title" onClick={e => {if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}} onClose={() => {if(dialog.current?.open)return;video.current?.pause();setOpened(false);setFailed(false);opener.current?.focus();}}>
      <header><h2 id="ranger-welcome-title">Welcome to the Ranger Station</h2><button type="button" autoFocus onClick={close} aria-label="Close welcome video">Close ×</button></header>
      {opened&&<video ref={video} controls playsInline preload="metadata" poster="/media/ranger-station-welcome.jpg" onError={()=>setFailed(true)} aria-label="Ranger Station welcome video"><source src="/media/ranger-station-welcome.mp4" type="video/mp4"/></video>}
      {failed&&<p>The video could not load. <a href="/media/ranger-station-welcome.mp4">Open the welcome video</a>.</p>}
    </dialog>
  </>;
}
