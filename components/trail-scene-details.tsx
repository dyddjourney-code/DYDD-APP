"use client";

import { useRef, type CSSProperties } from "react";
import styles from "./trail-scene-details.module.css";

export const fruitOfTheSpirit = "But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control.";
const vineVerse = "I am the vine; you are the branches. If you remain in me and I in you, you will bear much fruit; apart from me you can do nothing.";
type Trail = "fruitful" | "gifts" | "designpd" | "designid" | "journey";
export type TrailSceneDetailsProps = {
  trail: Trail; moduleIndex: number; learnerName?: string; moduleTitle?: string;
  selectedLessonTitle?: string; selectedLessonBody?: readonly unknown[]; hidden?: boolean;
  /** Other trail owners supply geometry traced from their own artwork. */
  artwork?: { source: string; width: number; height: number; pages?: [SceneBookPageGeometry,SceneBookPageGeometry]; cover?: SceneBookPageGeometry };
  reportTitle?: string;
};
export type SceneBookPageGeometry = { transform: string; width: number; height: number };
type Page = SceneBookPageGeometry;
const page = (x:number,y:number, ax:number,ay:number,bx:number,by:number):Page => ({transform:`matrix(${ax/480} ${ay/480} ${bx/600} ${by/600} ${x} ${y})`,width:480,height:600});
// Coordinates are traced from the actual approved art, not viewport percentages.
const fruitPages:Record<number,[Page,Page]> = {
  1:[page(474,568,103,-20,43,70),page(589,548,99,-5,52,76)],
  2:[page(427,510,58,-13,39,29),page(490,498,54,4,36,30)],
  3:[page(469,398,62,-14,26,48),page(541,383,59,-3,35,52)],
  4:[page(873,627,100,-2,-42,67),page(992,632,119,17,-32,77)],
};
const giftsPractice:[Page,Page]=[page(99,716,185,-30,72,195),page(316,687,169,9,104,175)];
function plainBody(body:readonly unknown[] = []) {
  return body.flatMap(block=>{
    if(typeof block==='string')return [block];
    if(!block||typeof block!=='object')return [];
    if('items' in block && Array.isArray(block.items))return block.items.filter((item):item is string=>typeof item==='string');
    if('text' in block)return Array.isArray(block.text)?block.text.map(String):[String(block.text)];
    return [];
  }).join(' ');
}

function BookPage({geometry,children,cover=false,inscription=false}:{geometry:Page;children:React.ReactNode;cover?:boolean;inscription?:boolean}) {
  return <foreignObject {...geometry}><div className={`${styles.page} ${cover?styles.cover:""} ${inscription?styles.inscription:""}`}>{children}</div></foreignObject>;
}

/** Mount beside .sg-scene-art, not inside the lesson or bottom CTA.
 * Uses the same centered background-size:cover geometry as the source image. */
export function TrailSceneDetails({trail,moduleIndex,learnerName,moduleTitle,selectedLessonTitle,selectedLessonBody,hidden=false,artwork,reportTitle}:TrailSceneDetailsProps) {
  const dialog=useRef<HTMLDialogElement>(null);
  if(hidden || moduleIndex===0)return null;
  const fruitful=trail==="fruitful";
  const practice=trail==="gifts" && moduleIndex===3;
  const report=moduleIndex===1;
  const verse=fruitful && [2,4].includes(moduleIndex);
  const vine=fruitful && moduleIndex===3;
  const title=report ? reportTitle || `${fruitful?"Fruitful Life 360":trail==="gifts"?"Spiritual Gifts":trail==="designpd"?"DesignPD":trail==="designid"?"DesignID":"Discover Your Divine Design"}` : verse?"Galatians 5:22–23":vine?"John 15:5":selectedLessonTitle||moduleTitle||"Field notes";
  const text=verse?fruitOfTheSpirit:vine?vineVerse:!report&&selectedLessonBody?.length?plainBody(selectedLessonBody):"Receive your report with curiosity, humility, and hope. Your design is an invitation to grow and serve.";
  const landscapeGifts=trail==="gifts" && [1,4,5].includes(moduleIndex);
  const w=artwork?.width ?? (fruitful||landscapeGifts?1200:800);
  const h=artwork?.height ?? (fruitful?(moduleIndex===3?675:800):landscapeGifts?675:moduleIndex===2?800/.75:1200);
  const pages=artwork?.pages ?? (fruitful?fruitPages[moduleIndex]:practice?giftsPractice:moduleIndex===2?[page(501,735,99,-7,-40,90),page(622,741,106,15,-50,93)]:moduleIndex===4?[page(2,539,68,-20,9,102),page(89,521,133,12,89,110)]:undefined);
  const source=artwork?.source ?? (fruitful?`/brand/fruitful-life-360/scene-${moduleIndex+1}.webp`: (trail==="gifts"&&moduleIndex===2?"/brand/trail-world/gifts-3.webp":`/brand/spiritual-gifts-mobile/scene-${moduleIndex+1}.webp`));
  const ratio=artwork ? artwork.width/artwork.height : fruitful?(moduleIndex===3?1672/941:1.5):landscapeGifts?1672/941:moduleIndex===2?.75:2/3;
  const canvasStyle={"--art-ratio":ratio,"--art-inverse":1/ratio} as CSSProperties;
  return <div className={styles.layer} data-trail={trail} data-stop={moduleIndex+1} style={canvasStyle}>
    <div className={styles.canvas}>
      <svg className={styles.svg} viewBox={`0 0 ${w} ${h}`} aria-label={`${title} scene book`}>
        {((landscapeGifts && moduleIndex!==4)||artwork?.cover) && <g className={styles.book} role="button" tabIndex={0} aria-label={`Read the scene book: ${title}`} onClick={()=>dialog.current?.showModal()} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();dialog.current?.showModal();}}}>
          <BookPage geometry={artwork?.cover ?? (moduleIndex===1?page(453,448,222,-19,108,135):page(242,526,66,-14,68,55))} inscription><span className={styles.eyebrow}>DYDD · FIELD NOTES</span><span className={styles.coverMark}>❧</span><h3>{reportTitle || (moduleIndex===1?"Spiritual Gifts":"A Faithful Next Step")}</h3><p>{learnerName||"Receive · Serve · Grow"}</p></BookPage>
        </g>}
        {pages && <g className={styles.book} role="button" tabIndex={0} aria-label={`Read the scene book: ${title}`} onClick={()=>dialog.current?.showModal()} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();dialog.current?.showModal();}}}>
          <BookPage geometry={pages[0]}>
            {report?<><span className={styles.eyebrow}>DISCOVER YOUR DIVINE DESIGN</span><svg viewBox="0 0 200 250" className={styles.botanical} aria-hidden="true"><path d="M100 230Q80 140 114 30M100 170Q20 140 35 110Q85 106 100 170M105 130Q170 90 169 65Q112 64 105 130M109 82Q60 45 77 24Q112 29 109 82" fill="none" stroke="currentColor" strokeWidth="3"/></svg><small>A gentle mirror for growth</small></>:vine?<><span className={styles.eyebrow}>REMAIN IN ME</span><svg viewBox="0 0 240 300" className={styles.cross} aria-label="Hand-drawn cross on a hill"><path d="M8 276Q115 174 231 278M119 218L116 45M78 91L157 87M119 218L122 46M80 95L156 91" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg></>:<><span className={styles.eyebrow}>{verse&&moduleIndex===4?"A QUIET JOURNAL ENTRY":verse?"FRUIT OF THE SPIRIT":"LEARNED BY DOING"}</span><h3>{title}</h3><p>{verse?fruitOfTheSpirit: text.slice(0,520)}</p>{verse&&<small>Galatians 5:22–23</small>}</>}
          </BookPage>
          <BookPage geometry={pages[1]} cover={report}>
            {report?<><span className={styles.eyebrow}>DYDD · FIELD REPORT</span><span className={styles.coverMark}>❧</span><h3>{title}</h3><span className={styles.coverRule}/><p>{learnerName||"Your personal formation journey"}</p><small>REFLECT · RECEIVE · GROW</small></>:vine?<><h3>John 15:5</h3><p>{vineVerse}</p><small>Abide before striving.</small></>:verse?<><h3>{moduleIndex===4?"Today, I will remain.":"Keep in step with the Spirit"}</h3><p>{moduleIndex===4?"Let love become visible in the ordinary moments of this day.":"Against such things there is no law."}</p><small>Galatians 5:22–23</small></>:<><h3>{title}</h3><p>{text.slice(520,1040)||text.slice(0,520)}</p><small>Practice with humility. Notice the fruit.</small></>}
          </BookPage>
        </g>}
        {fruitful&&moduleIndex===2&&<><text x="231" y="323" transform="rotate(-64 231 323)" className={styles.engraving}>Galatians 5:22–23</text><g className={styles.ants}>{[0,1,2].map(i=><g key={i} className={styles.ant} style={{"--delay":`${i*-2.7}s`} as CSSProperties} transform={`translate(${530+i*17} ${555-i*2})`}><ellipse rx="1.5" ry="1"/><circle cx="2" r=".8"/><path d="M-2 -2L1 2M-2 2L1 -2" stroke="currentColor" strokeWidth=".5"/></g>)}</g></>}
        {trail==="gifts"&&moduleIndex===2&&<g>{[0,1,2].map(i=><g key={i} className={styles.ant} style={{"--delay":`${-i*3}s`} as CSSProperties} transform={`translate(${736+i*5} ${640+i*13})`}><ellipse rx="2" ry="1.1"/><circle cx="2.6" r="1"/><path d="M-2 -3L1 3M-2 3L1 -3" stroke="currentColor" strokeWidth=".6"/></g>)}</g>}
        {practice&&<><g className={styles.ladybug} transform="translate(190 1105) rotate(-25)"><ellipse rx="4" ry="6" fill="#a42e1f"/><path d="M0 -5V6" stroke="#1e1a15"/><circle cy="-6" r="2.6"/>{[-2,2].map(x=><circle key={x} cx={x} cy="1" r="1"/>)}</g>{[0,1].map(i=><g key={i} className={styles.butterfly} style={{"--delay":`${-i*4}s`} as CSSProperties} transform={`translate(${470+i*130} ${600-i*30})`}><ellipse rx="4" ry="2.5" fill="#caa75c"/><ellipse cx="6" rx="4" ry="2.5" fill="#f1cd80"/></g>)}</>}
        {fruitful&&moduleIndex===4&&<><g className={styles.steam} stroke="#f5ecd5" strokeWidth="2" fill="none"><path d="M885 564Q873 547 885 534T884 508"/><path d="M897 563Q910 548 898 535T899 512"/></g><g transform="translate(1150 665)"><ellipse cx="2" cy="19" rx="22" ry="5" fill="#302b1477"/><circle r="19" fill="#c88b35"/><circle cx="-5" cy="-6" r="9" fill="#dfa449"/><path d="M0 -17Q1 -24 6 -27" stroke="#53482a" strokeWidth="3"/><path d="M4 -21Q19 -31 20 -20Q10 -14 4 -21" fill="#6b7936"/></g></>}
        {trail==="gifts"&&moduleIndex===4&&<g className={styles.fireSmoke} fill="none" stroke="#efe4c2" strokeWidth="2"><path d="M615 420Q598 392 611 365T609 320"/><path d="M627 420Q643 387 625 359"/><circle className={styles.spark} cx="615" cy="425" r="1.5" fill="#f2b960"/></g>}
        {/* Three isolated leaf windows. Only these small clipped source patches move. */}
        {(fruitful||practice||moduleIndex===2)&&[0,1,2].map(i=>{
          const boxes=fruitful?[[w*.08,h*.08,56,38],[w*.78,h*.14,62,44],[w*.89,h*.72,57,40]]:[[75,170,60,55],[180,250,46,70],[710,350,44,65]];
          const [x,y,bw,bh]=boxes[i]; const id=`leaf-${trail}-${moduleIndex}-${i}`;
          return <g key={id}><defs><clipPath id={id}><ellipse cx={x+bw/2} cy={y+bh/2} rx={bw/2} ry={bh/2}/></clipPath></defs><g clipPath={`url(#${id})`}><g className={styles.leaf} style={{"--delay":`${i*-3.1}s`,"--duration":`${7+i*2.3}s`,transformOrigin:`${x+bw/2}px ${y+bh}px`} as CSSProperties}><image href={source} x="0" y="0" width={w} height={h}/></g></g></g>;
        })}
      </svg>
    </div>
    {trail==="gifts"&&[4,5].includes(moduleIndex)&&<button className={styles.mobileBook} type="button" aria-label={`Read the scene book: ${title}`} onClick={()=>dialog.current?.showModal()}>▤</button>}
    <dialog ref={dialog} className={styles.reader} aria-label={title} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}><button type="button" onClick={()=>dialog.current?.close()} aria-label="Close scene book">×</button><p className={styles.eyebrow}>{report?"PERSONAL FIELD REPORT":fruitful&&moduleIndex===4?"PORCH JOURNAL":"TRAIL BOOK"}</p><h2>{title}</h2>{report&&learnerName&&<p>{learnerName}</p>}{vine&&<svg viewBox="0 0 160 120" width="120" aria-label="Hand-drawn cross on a hill"><path d="M5 115Q80 60 155 115M80 93V12M56 36H104" stroke="currentColor" fill="none" strokeWidth="2"/></svg>}<p>{text}</p>{verse&&<p>Against such things there is no law.</p>}{(verse||vine)&&<small>{title}</small>}{practice&&<p>Source: the currently selected lesson in Learned by Doing.</p>}</dialog>
  </div>;
}
