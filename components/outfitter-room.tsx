"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ReviewAwareLink } from "@/components/review-aware-link";
import styles from "./outfitter-scene.module.css";

export const biblePlans = { id: "bible-plans", label: "Bible Plans", description: "Bible reading plans are in preparation. Come back soon." } as const;
export const upcomingTools = [
 { id: "care", label: "CARE", description: "Connect, Act, Reflect, Explore. A personal-journal and Bible-study guide is being prepared, with an explanation and downloadable guide coming soon." },
 { id: "testimonies", label: "Testimonies", description: "Stories of God at work, shared through photographs, letters, audio and other keepsakes. The collection is coming soon." },
 { id: "resources", label: "Resources", description: "A collection of helpful PDF guides and reference documents. Downloads are coming soon." },
 { id: "capacity", label: "Capacity Planning", description: "Make room for what matters: reflect on your time, commitments and available capacity. Planning tools are coming soon." },
] as const;
export const outfitterTools = [
 { id: "scripture", label: "Memory by Design", href: "/outfitter/scripture-memory" },
 { ...biblePlans, href: null },
 { id: "books", label: "DYDD Books", href: "https://www.amazon.com/author/john-willoughby" },
 { id: "chapel", label: "Chapel", href: "/base-camp?scene=chapel" },
 { id: "gathering", label: "Gathering Guide", href: "/outfitter/gathering-guide" },
 { id: "character-6", label: null, href: null },
 ...upcomingTools.map(tool => ({...tool, href: null})),
 ...Array.from({ length: 2 }, (_, i) => ({ id: `character-${i + 11}`, label: null, href: null })),
] as const;
// Cubby rails mapped from the former crop back to the original complete room.
// Separate rotate/translate properties preserve anchoring during the global tactile press transform.
const cubbyCenters = [17.6, 35.333, 49.974, 62.896];
function plaquePosition(column: number, lower = false): React.CSSProperties {
 return { left: `${(65 + cubbyCenters[column] * 10.88) / 16.72}%`, top: `${(lower ? [76.787,75.527,74.486,73.567] : [48.654,49.409,50.033,50.583])[column] * 612 / 941}%`, "--plaque-width": `${[10.2,8.7,7.8,8.1][column]}%`, "--shelf-angle": lower ? "-2.29deg" : "1.372deg" } as React.CSSProperties;
}

export function OutfitterRoom() {
 const params=useSearchParams();
 const tool=params.get("tool");
 const dialog = useRef<HTMLDialogElement>(null);
 const [selected, setSelected] = useState<(typeof upcomingTools)[number] | typeof biblePlans | null>(null);
 const viewport = useRef<HTMLDivElement>(null);
 const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
 useEffect(() => {
  const el = viewport.current;
  if (!el) return;
  const center = () => { el.scrollLeft = 0; el.scrollTop = 0; };
  center(); const observer = new ResizeObserver(center); observer.observe(el);
  return () => observer.disconnect();
 }, []);
 useEffect(()=>{const selectedTool=[biblePlans,...upcomingTools].find(item=>item.id===tool);if(selectedTool){setSelected(selectedTool);dialog.current?.showModal();}},[tool]);
 return <section className={`${styles.room} ${styles.inspect}`} aria-labelledby="outfitter-title" data-tool-capacity={outfitterTools.length} data-shelf-view="room">
  <h1 id="outfitter-title" className={styles.srOnly}>Outfitter</h1>
  <div ref={viewport} className={styles.viewport} aria-label="Twelve timber cubbies. Swipe or use arrow keys to look along the shelves." tabIndex={0}
   onPointerDown={e=>{if(e.pointerType==="mouse"&&!(e.target as HTMLElement).closest("a,button")){drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};e.currentTarget.setPointerCapture(e.pointerId);}}}
   onPointerMove={e=>{const d=drag.current;if(d){e.currentTarget.scrollLeft=d.left-(e.clientX-d.x);e.currentTarget.scrollTop=d.top-(e.clientY-d.y);}}}
   onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}
   onKeyDown={e=>{if(e.target!==e.currentTarget)return;const moves:Record<string,[number,number]>={ArrowLeft:[-150,0],ArrowRight:[150,0],ArrowUp:[0,-100],ArrowDown:[0,100]};if(moves[e.key]){e.preventDefault();e.currentTarget.scrollBy({left:moves[e.key][0],top:moves[e.key][1],behavior:"instant"});}}}>
   <div className={styles.plane}>
    <img className={styles.art} src="/scenes/outfitter/room-gathering-guide.webp" alt="The full warm timber Outfitter room, with its desk, lamp, leather journal, window, trunk and twelve stocked cubbies: Bibles and memory cards, dated composition journals, DYDD books, a little wooden chapel, CARE study journals and cards, photographic and recorded testimony keepsakes, document folios, an open planner with a watch and hourglass, a DYDD Gathering Guide booklet and brass compass, and three collections of outdoor keepsakes." width="1672" height="941" draggable={false}/>
    <div className={styles.shelfDetails}>
     <p className={styles.srOnly}>Dated journals: 2023 and 2025. DYDD Bible Plan booklet. CARE study cards: Connect, Act, Reflect, Explore.</p>
     <ReviewAwareLink href="/outfitter/gathering-guide" className={`${styles.plaque} ${styles.gatheringPlaque}`} style={{left:"52.3%",top:"33.55%","--plaque-width":"7.25%","--shelf-angle":"1.372deg"} as React.CSSProperties} aria-label="Gathering Guide — plan and care for your private group"><span className={styles.engraving}>Gathering Guide</span></ReviewAwareLink>
     {upcomingTools.map((tool,i)=><button key={tool.id} type="button" data-upcoming={tool.id} className={`${styles.plaque} ${styles.upcomingPlaque}`} style={plaquePosition(i, true)} aria-haspopup="dialog" onClick={()=>{setSelected(tool);dialog.current?.showModal();}}><span className={styles.engraving}>{tool.label}</span></button>)}
     {outfitterTools.slice(0,4).map((tool,i)=>tool.href?<ReviewAwareLink key={tool.id} className={styles.plaque} style={plaquePosition(i)} href={tool.href} target={tool.id==="books"?"_blank":undefined} rel={tool.id==="books"?"noopener noreferrer":undefined} aria-label={tool.id==="books"?"DYDD Books — John Willoughby’s author page (opens in a new tab)":tool.label!}><span className={styles.engraving}>{tool.label}</span></ReviewAwareLink>:<button key={tool.id} type="button" data-upcoming="bible-plans" className={styles.plaque} style={plaquePosition(i)} aria-haspopup="dialog" onClick={()=>{setSelected(biblePlans);dialog.current?.showModal();}}><span className={styles.engraving}>{tool.label}</span></button>)}
    </div>
   </div>
  </div>
  <dialog ref={dialog} className={styles.comingSoon} aria-labelledby="coming-soon-title" aria-describedby="coming-soon-description" onKeyDown={e=>{if(e.key==="Tab"){e.preventDefault();e.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();}}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>
   <span className={styles.soonEyebrow}>In preparation</span>
   <h2 id="coming-soon-title">{selected?.label}</h2>
   <p id="coming-soon-description">{selected?.description}</p>
   <form method="dialog"><button type="submit" autoFocus>Back to the shelves</button></form>
  </dialog>
 </section>;
}
