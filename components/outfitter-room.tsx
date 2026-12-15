"use client";
import { useEffect, useRef, useState } from "react";
import { ReviewAwareLink } from "@/components/review-aware-link";
import styles from "./outfitter-scene.module.css";

export const upcomingTools = [
 { id: "care", label: "CARE", description: "Connect, Act, Reflect, Explore. A personal-journal and Bible-study guide is being prepared, with an explanation and downloadable guide coming soon." },
 { id: "testimonies", label: "Testimonies", description: "Stories of God at work, shared through photographs, letters, audio and other keepsakes. The collection is coming soon." },
 { id: "resources", label: "Resources", description: "A collection of helpful PDF guides and reference documents. Downloads are coming soon." },
 { id: "capacity", label: "Capacity Planning", description: "Make room for what matters: reflect on your time, commitments and available capacity. Planning tools are coming soon." },
] as const;
export const outfitterTools = [
 { id: "scripture", label: "Memory by Design", href: "/outfitter/scripture-memory" },
 { id: "notes", label: "Reflections", href: "/base-camp?scene=fieldnotes" },
 { id: "books", label: "DYDD Books", href: "https://www.amazon.com/author/john-willoughby" },
 { id: "chapel", label: "Chapel", href: "/base-camp?scene=chapel" },
 ...Array.from({ length: 2 }, (_, i) => ({ id: `character-${i + 5}`, label: null, href: null })),
 ...upcomingTools.map(tool => ({...tool, href: null})),
 ...Array.from({ length: 2 }, (_, i) => ({ id: `character-${i + 11}`, label: null, href: null })),
] as const;
const verse = "For we are God’s handiwork, created in Christ Jesus to do good works, which God prepared in advance for us to do.";

export function OutfitterRoom() {
 const dialog = useRef<HTMLDialogElement>(null);
 const [selected, setSelected] = useState<(typeof upcomingTools)[number] | null>(null);
 const viewport = useRef<HTMLDivElement>(null);
 const explore = useRef<HTMLButtonElement>(null);
 const back = useRef<HTMLButtonElement>(null);
 const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
 const [close, setClose] = useState(false);
 const [zoom, setZoom] = useState(1);
 useEffect(() => {
  const el = viewport.current;
  if (!el) return;
  const center = () => { el.scrollLeft = close ? 0 : (el.scrollWidth-el.clientWidth)/2; el.scrollTop=0; };
  center(); const observer = new ResizeObserver(center); observer.observe(el);
  return () => observer.disconnect();
 }, [close]);
 function stepBack(){setClose(false);setZoom(1);requestAnimationFrame(()=>explore.current?.focus());}
 return <section className={`${styles.room} ${close?styles.inspect:""}`} aria-labelledby="outfitter-title" data-tool-capacity={outfitterTools.length} data-shelf-view={close?"close":"arrival"} onKeyDown={e=>{if(e.key==="Escape"&&close&&!dialog.current?.open){e.preventDefault();stepBack();}}}>
  <h1 id="outfitter-title" className={styles.srOnly}>Outfitter</h1>
  <div ref={viewport} className={styles.viewport} aria-label={close?"Twelve timber cubbies. Swipe or use arrow keys to look along the shelves.":"Outfitter room. Swipe sideways to look around."} tabIndex={0}
   onPointerDown={e=>{if(e.pointerType==="mouse"&&!(e.target as HTMLElement).closest("a,button")){drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};e.currentTarget.setPointerCapture(e.pointerId);}}}
   onPointerMove={e=>{const d=drag.current;if(d){e.currentTarget.scrollLeft=d.left-(e.clientX-d.x);e.currentTarget.scrollTop=d.top-(e.clientY-d.y);}}}
   onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}
   onKeyDown={e=>{if(e.target!==e.currentTarget)return;const moves:Record<string,[number,number]>={ArrowLeft:[-150,0],ArrowRight:[150,0],ArrowUp:[0,-100],ArrowDown:[0,100]};if(moves[e.key]){e.preventDefault();e.currentTarget.scrollBy({left:moves[e.key][0],top:moves[e.key][1],behavior:"instant"});}}}>
   <div className={styles.plane} style={close?{"--zoom":zoom} as React.CSSProperties:undefined}>
    {close?<img className={styles.art} src="/scenes/outfitter/shelves-four-collections.webp" alt="The same warm timber room, closer to twelve stocked cubbies: Bibles and memory cards, dated composition journals, DYDD books, a little wooden chapel, CARE study journals and cards, photographic and recorded testimony keepsakes, document folios, an open planner with a watch and hourglass, and four collections of outdoor keepsakes." width="1672" height="941" draggable={false}/>:<picture><source media="(max-width: 640px)" srcSet="/scenes/outfitter/room-immersive-phone.webp"/><img className={styles.art} src="/scenes/outfitter/room-stocked.webp" alt="A warmly lit mountain-lodge Outfitter, with twelve timber cubbies, an oak worktable and an alpine forest outside the window." width="1672" height="941" fetchPriority="high" draggable={false}/></picture>}
    {!close&&<><span className={`${styles.lamplight} ${styles.hangingLight}`} aria-hidden="true"/><span className={`${styles.lamplight} ${styles.tableLight}`} aria-hidden="true"/></>}
    {close&&<div className={styles.shelfDetails}>
     <div className={styles.memoryCard}><strong>Ephesians 2:10 · NIV</strong><span>{verse}</span></div>
     <span className={styles.date2023}>2023</span><span className={styles.date2025}>2025</span>
     <div className={styles.journalCover}><span>DYDD</span><strong>Reflection<br/>Journal</strong></div>
     <img className={styles.bookCover} src="/scenes/outfitter/dydd-book.webp" alt="Original approved Discover Your Divine Design book cover" draggable={false}/>
     <img className={styles.workbookCover} src="/scenes/outfitter/dydd-workbook.webp" alt="Original approved DYDD workbook cover" draggable={false}/>
     <div className={styles.careCards} aria-label="CARE study cards: Connect, Act, Reflect, Explore"><span>Connect</span><span>Act</span><span>Reflect</span><span>Explore</span></div>
     {upcomingTools.map((tool,i)=><button key={tool.id} type="button" data-upcoming={tool.id} className={`${styles.plaque} ${styles.upcomingPlaque}`} style={{left:`${[15,35.5,48,61][i]}%`}} aria-haspopup="dialog" onClick={()=>{setSelected(tool);dialog.current?.showModal();}}>{tool.label}<span aria-hidden="true"> ›</span></button>)}
     {outfitterTools.slice(0,4).map((tool,i)=>tool.href?<ReviewAwareLink key={tool.id} className={styles.plaque} style={{left:`${[15,32,48,61][i]}%`}} href={tool.href} target={tool.id==="books"?"_blank":undefined} rel={tool.id==="books"?"noopener noreferrer":undefined} aria-label={tool.id==="books"?"DYDD Books — John Willoughby’s author page (opens in a new tab)":tool.id==="notes"?"Reflections — open Field Notes":tool.label!}>{tool.label}<span aria-hidden="true"> ›</span></ReviewAwareLink>:<span key={tool.id} className={styles.plaque} style={{left:`${[15,32,48,61][i]}%`}} title="Book destination is not available in this room yet">{tool.label}</span>)}
    </div>}
   </div>
  </div>
  {close?<><button ref={back} type="button" className={`${styles.control} ${styles.back}`} onClick={stepBack} autoFocus>← Step back</button><div className={styles.controls} aria-label="Shelf inspection controls"><button type="button" onClick={()=>setZoom(z=>Math.max(1,z-.15))} disabled={zoom<=1} aria-label="Zoom out">−</button><span>Look along the shelves</span><button type="button" onClick={()=>setZoom(z=>Math.min(1.45,z+.15))} disabled={zoom>=1.45} aria-label="Zoom in">+</button></div></>:<button ref={explore} type="button" className={`${styles.control} ${styles.explore}`} onClick={()=>{setClose(true);requestAnimationFrame(()=>back.current?.focus());}}>Explore Shelves <span aria-hidden="true">↗</span></button>}
  <dialog ref={dialog} className={styles.comingSoon} aria-labelledby="coming-soon-title" aria-describedby="coming-soon-description" onKeyDown={e=>{if(e.key==="Tab"){e.preventDefault();e.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();}}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>
   <span className={styles.soonEyebrow}>In preparation</span>
   <h2 id="coming-soon-title">{selected?.label}</h2>
   <p id="coming-soon-description">{selected?.description}</p>
   <form method="dialog"><button type="submit" autoFocus>Back to the shelves</button></form>
  </dialog>
 </section>;
}
