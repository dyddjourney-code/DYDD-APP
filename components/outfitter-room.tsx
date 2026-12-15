"use client";
import { useRef } from "react";
import { ReviewAwareLink } from "@/components/review-aware-link";
import styles from "./outfitter.module.css";
const bays = Array.from({length:12}, (_,i)=>({number:i+1, title:i===0?"Scripture Memory":i===1?"Field Notes":"Open space", href:i===0?"/outfitter/scripture-memory":i===1?"/base-camp?scene=fieldnotes":null}));
export function OutfitterRoom() {
 const trunk=useRef<HTMLDialogElement>(null);
 return <section className={styles.room} aria-labelledby="outfitter-title">
 <header className={styles.heading}><div><p className={styles.eyebrow}>BASE CAMP / GEAR ROOM</p><h1 id="outfitter-title">The Outfitter</h1><p>Good tools. A lighter pack. Room for what comes next.</p></div><ReviewAwareLink href="/base-camp?scene=camp">Back to Base Camp</ReviewAwareLink></header>
 <div className={styles.scene}><img src="/scenes/outfitter/room.svg" alt="An illustrated timber equipment room with twelve numbered shelf bays, Scripture cards on the worktable, a mountain window and a storage trunk." width="1440" height="880" />
 <div className={styles.sceneCaption}>Your everyday equipment, all in one room.</div>
 <ReviewAwareLink className={`${styles.hotspot} ${styles.tableTarget}`} href="/outfitter/scripture-memory"><span>ON THE WORKTABLE</span><strong>Scripture Memory</strong><small>Open your pocket kit →</small></ReviewAwareLink>
 <button className={`${styles.hotspot} ${styles.trunkTarget}`} onClick={()=>trunk.current?.showModal()}><span>THE STORAGE TRUNK</span><strong>Room to grow</strong><small>About the empty shelves</small></button>
 </div>
 <div className={styles.roomGuide}><div><p className={styles.eyebrow}>TAKE SOMETHING WITH YOU</p><h2>Start at the worktable.</h2><p>Learn a verse, turn a card, and come back to it. Scripture Memory is ready to try; your saved reflections stay in Field Notes.</p><ReviewAwareLink className={styles.primary} href="/outfitter/scripture-memory">Open Scripture Memory →</ReviewAwareLink></div><aside><span className={styles.eyebrow}>YOUR NOTEBOOK HASN’T MOVED</span><h3>Field Notes</h3><p>Return to your existing reflections and declarations.</p><ReviewAwareLink href="/base-camp?scene=fieldnotes">Open Field Notes →</ReviewAwareLink></aside></div>
 <section className={styles.shelfSection} aria-labelledby="shelf-title"><div className={styles.shelfHeading}><div><p className={styles.eyebrow}>THE EQUIPMENT SHELVES</p><h2 id="shelf-title">A place for twelve tools.</h2></div><p>Two destinations connected.<br/>Ten spaces left open on purpose.</p></div><ol className={styles.bays}>{bays.map(b=><li key={b.number} className={b.href?styles.stocked:styles.empty}><span className={styles.bayNumber}>{String(b.number).padStart(2,"0")}</span>{b.href?<ReviewAwareLink href={b.href}><strong>{b.title}</strong><span>{b.number===1?"Practice at the worktable":"Your existing notebook"} →</span></ReviewAwareLink>:<><strong>Open space</strong><span>No tool here yet</span></>}</li>)}</ol></section>
 <p className={styles.note}>Sandbox room preview · Scripture cards save only in this browser. No reminders, recording, groups, or account sync are connected.</p>
 <dialog className={styles.dialog} ref={trunk} aria-labelledby="trunk-title"><h2 id="trunk-title">Room to grow</h2><p>The shelves have twelve numbered places. Scripture Memory and your existing Field Notes are connected; the other ten spaces are empty, not promised or usable tools.</p><p>New equipment can be added without rebuilding the room.</p><button className={styles.primary} autoFocus onClick={()=>trunk.current?.close()}>Back to the room</button></dialog>
 </section>;
}
