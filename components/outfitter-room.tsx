"use client";
import { useEffect, useRef } from "react";
import { ReviewAwareLink } from "@/components/review-aware-link";
import styles from "./outfitter-scene.module.css";

/** Image-space destinations; unstocked storage is scenery, never a fake tool. */
export const outfitterTools = [
 { id: "scripture", label: "Scripture Memory", href: "/outfitter/scripture-memory" },
 { id: "notes", label: "Field Notes", href: "/base-camp?scene=fieldnotes" },
 ...Array.from({ length: 10 }, (_, i) => ({ id: `storage-${i + 3}`, label: null, href: null })),
] as const;

export function OutfitterRoom() {
 const viewport = useRef<HTMLDivElement>(null);
 const drag = useRef<{ x: number; scroll: number } | null>(null);
 useEffect(() => {
  const el = viewport.current;
  if (!el) return;
  const center = () => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; };
  center();
  const observer = new ResizeObserver(center);
  observer.observe(el);
  return () => observer.disconnect();
 }, []);
 return <section className={styles.room} aria-labelledby="outfitter-title" data-tool-capacity={outfitterTools.length}>
  <h1 id="outfitter-title" className={styles.srOnly}>The Outfitter</h1>
  <div ref={viewport} className={styles.viewport} aria-label="Outfitter room. Swipe sideways to look around." tabIndex={0}
   onPointerDown={e => { if(e.pointerType === "mouse" && !(e.target as HTMLElement).closest("a,button")){drag.current={x:e.clientX,scroll:e.currentTarget.scrollLeft}; e.currentTarget.setPointerCapture(e.pointerId);} }}
   onPointerMove={e => {if(drag.current)e.currentTarget.scrollLeft=drag.current.scroll-(e.clientX-drag.current.x);}}
   onPointerUp={() => {drag.current=null;}} onPointerCancel={() => {drag.current=null;}}
   onKeyDown={e => {if(e.target!==e.currentTarget)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();e.currentTarget.scrollBy({left:e.key==="ArrowLeft"?-160:160,behavior:"instant"});}}}>
   <div className={styles.plane}>
    <picture><source media="(max-width: 640px)" srcSet="/scenes/outfitter/room-immersive-phone.webp"/><img className={styles.art} src="/scenes/outfitter/room-immersive.webp" alt="A sunlit mountain-lodge equipment room: timber storage niches, a lantern-lit oak table with a pocket Scripture card kit and leather field notebook, and an alpine forest beyond the window." width="1672" height="941" fetchPriority="high" draggable={false}/></picture>
    <span className={`${styles.lamplight} ${styles.hangingLight}`} aria-hidden="true"/><span className={`${styles.lamplight} ${styles.tableLight}`} aria-hidden="true"/>
    <ReviewAwareLink className={`${styles.hotspot} ${styles.scripture}`} href="/outfitter/scripture-memory"><span className={styles.dot} aria-hidden="true"/><span>Scripture Memory</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></ReviewAwareLink>
    <ReviewAwareLink className={`${styles.hotspot} ${styles.notes}`} href="/base-camp?scene=fieldnotes"><span className={styles.dot} aria-hidden="true"/><span>Field Notes</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></ReviewAwareLink>
   </div>
  </div>
 </section>;
}
