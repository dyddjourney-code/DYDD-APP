"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ranger-welcome.module.css";

const welcomeHeardKey = "dydd:ranger-welcome:played:v1";
/** Browser-local first welcome; replay always remains on the physical plaque. */
export function RangerWelcome() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const attempted = useRef(false);
  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    try { if (localStorage.getItem(welcomeHeardKey)) return; } catch { /* private browsing may disable storage */ }
    setOpened(true);
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (!opened) return;
    let current = true;
    const playback = video.current?.play();
    playback?.catch(() => { if (current) setBlocked(true); });
    return () => { current = false; };
  }, [opened]);
  function markPlayed() {
    setBlocked(false);
    try { localStorage.setItem(welcomeHeardKey, "1"); } catch { /* playback still works without persistence */ }
  }
  function close() { video.current?.pause(); dialog.current?.close(); }
  return <>
    <button ref={opener} type="button" className={styles.plaque} data-ranger-welcome aria-label="Play Ranger’s Welcome — A quick look around" aria-haspopup="dialog" onClick={() => {setBlocked(false);setOpened(true);dialog.current?.showModal();}}><img src="/brand/environments/ranger-approved-welcome-plaque.png" alt="" width={255} height={231} draggable={false}/></button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="ranger-welcome-title" onClick={e => {if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}} onClose={() => {if(dialog.current?.open)return;video.current?.pause();setOpened(false);setFailed(false);opener.current?.focus();}}>
      <header><h2 id="ranger-welcome-title">Welcome to the Ranger Station</h2><button type="button" autoFocus onClick={close} aria-label="Close welcome video">Close ×</button></header>
      {opened&&<video ref={video} controls playsInline preload="metadata" poster="/media/ranger-station-welcome.jpg" onPlaying={markPlayed} onError={()=>setFailed(true)} aria-label="Ranger Station welcome video"><source src="/media/ranger-station-welcome.mp4" type="video/mp4"/></video>}
      {blocked&&!failed&&<button type="button" className={styles.play} onClick={()=>{void video.current?.play().catch(()=>setBlocked(true));}}>Play the Ranger’s welcome</button>}
      {failed&&<p>The video could not load. <a href="/media/ranger-station-welcome.mp4">Open the welcome video</a>.</p>}
    </dialog>
  </>;
}
