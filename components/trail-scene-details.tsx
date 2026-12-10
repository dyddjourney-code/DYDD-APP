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
  fieldKitCourse?: "journey" | "gifts" | "designpd" | "designid" | "fruitful";
};
export type SceneBookPageGeometry = { transform: string; width: number; height: number; corners?: readonly [number,number][] };
type Page = SceneBookPageGeometry;
const page = (x:number,y:number, ax:number,ay:number,bx:number,by:number):Page => ({transform:"",width:480,height:600,corners:[[x,y],[x+ax,y+ay],[x+ax+bx,y+ay+by],[x+bx,y+by]]});
const plane = (corners: readonly [number,number][]):Page => ({transform:"",width:480,height:600,corners});
// Coordinates are traced from the actual approved art, not viewport percentages.
const fruitPages:Record<number,[Page,Page]> = {
  1:[page(474,568,103,-20,43,70),plane([[594,551],[679,544],[750,611],[642,619]])],
  2:[page(427,510,58,-13,39,29),page(490,498,54,4,36,30)],
  3:[plane([[468,398],[532,386],[566,441],[495,451]]),plane([[543,385],[594,382],[636,436],[576,441]])],
  4:[page(873,627,100,-2,-42,67),page(992,632,119,17,-32,77)],
};
const giftsPractice:[Page,Page]=[
  plane([[99,720],[275,695],[407,869],[176,900]]),
  plane([[321,699],[483,697],[620,839],[434,870]]),
];
/** Project all four corners, rather than assuming a parallelogram on the leather. */
export function scenePagePerspective(corners:readonly [number,number][], width:number,height:number) {
 const [a,b,c,d]=corners, dx=b[0]-c[0],dy=b[1]-c[1],ex=d[0]-c[0],ey=d[1]-c[1];
 const sx=a[0]-b[0]+c[0]-d[0],sy=a[1]-b[1]+c[1]-d[1],den=dx*ey-ex*dy;
 const g=(sx*ey-ex*sy)/den,h=(dx*sy-sx*dy)/den;
 return `matrix3d(${(b[0]-a[0]+g*b[0])/width},${(b[1]-a[1]+g*b[1])/width},0,${g/width},${(d[0]-a[0]+h*d[0])/height},${(d[1]-a[1]+h*d[1])/height},0,${h/height},0,0,1,0,${a[0]},${a[1]},0,1)`;
}
// Crops retain the painted source texture and a foliage-only alpha channel.
// Coordinates use the same art-space as the book; architecture never moves.
const foliage: Record<string, readonly (readonly [number, number, number, number])[]> = {
  "gifts-2": [[585,28,106,239],[74,150,100,94],[684,785,112,132]],
  "gifts-3": [[78,35,143,145],[39,1008,118,99],[651,702,120,113]],
  "gifts-4": [[25,0,138,220],[1000,20,152,130],[1042,542,140,116]],
  "gifts-5": [[75,20,110,163],[400,0,112,100],[74,363,134,123]],
  "fruitful-1": [[37,94,106,126],[1007,42,103,120],[1010,685,145,107]],
  "fruitful-2": [[95,25,103,104],[172,273,92,133],[1080,538,110,154]],
  "fruitful-3": [[377,42,98,140],[1020,92,100,113],[72,467,123,138]],
  "fruitful-4": [[264,10,118,95],[1052,20,104,134],[842,461,72,72]],
};
function Ants({x,y,angle=0}:{x:number;y:number;angle?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} aria-hidden="true">{[0,1,2].map(i=><g key={i} transform={`translate(${i*13} ${i%2*2})`}><g className={styles.ant} style={{"--delay":`${-i*3.7}s`} as CSSProperties}><path className={styles.antLegs} d="M-2-1L-4-3M0-1L1-3M2-1L4-3M-2 1L-4 3M0 1L1 3M2 1L4 3M3-1L5-2M3 0L5 1" fill="none" stroke="currentColor" strokeWidth=".55"/><ellipse cx="-2" rx="1.6" ry="1.15"/><ellipse rx="1.1" ry=".7"/><circle cx="2.1" r=".9"/></g></g>)}</g>;
}
function Vapour({x,y,width,height,smoke=false}:{x:number;y:number;width:number;height:number;smoke?:boolean}) {
  return <g aria-hidden="true">{[0,1,2].map(i=><image key={i} href="/brand/trail-nature/soft-vapour.png" x={x} y={y} width={width} height={height} className={smoke?styles.fireSmoke:styles.steam} style={{"--delay":`${-i*2.3}s`} as CSSProperties}/>)}</g>;
}
function plainBody(body:readonly unknown[] = []) {
  return body.flatMap(block=>{
    if(typeof block==='string')return [block];
    if(!block||typeof block!=='object')return [];
    if('items' in block && Array.isArray(block.items))return block.items.filter((item):item is string=>typeof item==='string');
    if('text' in block)return Array.isArray(block.text)?block.text.map(String):[String(block.text)];
    return [];
  }).join(' ');
}

function sceneExcerpt(text:string,start=0,length=240) {
 const tail=text.slice(start).replace(/^\S*\s/,start?"":"$&");
 if(tail.length<=length)return tail;
 return tail.slice(0,length).replace(/\s+\S*$/,"")+"…";
}

function BookPage({geometry,children,cover=false,inscription=false,mobileText}:{geometry:Page;children:React.ReactNode;cover?:boolean;inscription?:boolean;mobileText?:string}) {
  return <foreignObject {...(geometry.corners ? {width:1200,height:1200,style:{overflow:"visible",pointerEvents:"none" as const}} : geometry)}><div data-mobile-excerpt={mobileText} data-projected-scene-page={geometry.corners?"true":undefined} style={geometry.corners?{width:geometry.width,height:geometry.height,transform:scenePagePerspective(geometry.corners,geometry.width,geometry.height),transformOrigin:"0 0",pointerEvents:"auto"}:undefined} className={`${styles.page} ${cover?styles.cover:""} ${inscription?styles.inscription:""}`}>{children}{mobileText&&<div data-phone-scene-excerpt className={styles.phoneExcerpt}>{mobileText}</div>}</div></foreignObject>;
}

/** One normalized page, projectively mapped to all four traced paper corners. */
export function ProjectedScenePage({corners,children,className="",mobileText}:{corners:readonly [number,number][];children:React.ReactNode;className?:string;mobileText?:string}) {
 return <foreignObject width="1600" height="1600" style={{overflow:"visible",pointerEvents:"none"}}><div data-projected-scene-page data-mobile-excerpt={mobileText} style={{boxSizing:"border-box",width:480,height:600,transform:scenePagePerspective(corners,480,600),transformOrigin:"0 0"}} className={className}>{children}{mobileText&&<div data-phone-scene-excerpt className={styles.phoneExcerpt}>{mobileText}</div>}</div></foreignObject>;
}

export function FieldKitCoverInscription({course,title,learnerName}:{course?:TrailSceneDetailsProps["fieldKitCourse"];title:string;learnerName?:string}) {
 const badge=course==="journey"?"dydd":course==="gifts"?"spiritual-gifts":course==="fruitful"?"fruitlife-360":course||"designid";
 return <><span className={styles.eyebrow}>DYDD – Field Notes</span><img className={styles.courseIcon} src={`/brand/tools/badge-icons/${badge}-icon.png`} alt=""/><h3>{title}</h3><p>{learnerName || ""}</p></>;
}

/** Reused original hut-book surface, with the same course branding and name. */
export function HutBookInscription({course,title,learnerName}:{course:NonNullable<TrailSceneDetailsProps["fieldKitCourse"]>;title:string;learnerName?:string}) {
 return <ProjectedScenePage corners={[[42,40],[268,17],[452,135],[153,175]]} className={styles.hutInscription}><FieldKitCoverInscription course={course} title={title} learnerName={learnerName}/></ProjectedScenePage>;
}

/** Whole approved physical hut book, preserving its original angle and page block. */
export function HutBookMount({course,title,learnerName,x,y,width}:{course:"designid"|"fruitful"|"gifts";title:string;learnerName?:string;x:number;y:number;width:number}) {
 return <g data-hut-book-mount={course} transform={`translate(${x} ${y}) scale(${width/490})`}><image href="/brand/scene-books/original-hut-book.png" width="490" height="232"/><HutBookInscription course={course} title={title} learnerName={learnerName}/></g>;
}

/** Mount beside .sg-scene-art, not inside the lesson or bottom CTA.
 * Uses the same centered background-size:cover geometry as the source image. */
export function TrailSceneDetails({trail,moduleIndex,learnerName,moduleTitle,selectedLessonTitle,selectedLessonBody,hidden=false,artwork,reportTitle,fieldKitCourse}:TrailSceneDetailsProps) {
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
  const replacedSceneBook=(fruitful&&[1,2,4].includes(moduleIndex))||(trail==="gifts"&&moduleIndex===4);
  const pages=replacedSceneBook?undefined:artwork?.pages ?? (fruitful?fruitPages[moduleIndex]:practice?giftsPractice:moduleIndex===2?[plane([[503,735],[615,744],[555,841],[448,822]]),plane([[631,746],[730,757],[695,847],[571,839]])]:moduleIndex===4?[page(4,538,67,-20,9,101),page(88,520,130,13,87,109)]:undefined);

  const ratio=artwork ? artwork.width/artwork.height : fruitful?(moduleIndex===3?1672/941:1.5):landscapeGifts?1672/941:moduleIndex===2?.75:2/3;
  const natureKey=`${trail}-${moduleIndex}`;
  const canvasStyle={"--art-ratio":ratio,"--art-inverse":1/ratio} as CSSProperties;
  return <div className={styles.layer} data-field-kit-cover={fieldKitCourse} data-trail={trail} data-stop={moduleIndex+1} style={canvasStyle}>
    <div className={styles.canvas} data-trail-scene-canvas>
      <svg className={styles.svg} viewBox={`0 0 ${w} ${h}`} aria-label={`${title} scene book`}>
        {trail==="gifts"&&moduleIndex===4&&<g data-whole-hut-book><g className={styles.book} role="button" tabIndex={0} aria-label="Read Spiritual Gifts Field Notes" onClick={()=>dialog.current?.showModal()} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();dialog.current?.showModal();}}}><HutBookMount course="gifts" title="Spiritual Gifts" learnerName={learnerName} x={910} y={323} width={175}/></g></g>}
        {((landscapeGifts && moduleIndex!==4)||artwork?.cover) && <g className={styles.book} role="button" tabIndex={0} aria-label={`Read the scene book: ${title}`} onClick={()=>dialog.current?.showModal()} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();dialog.current?.showModal();}}}>
          <BookPage geometry={artwork?.cover ?? (moduleIndex===1?plane([[455,440],[681,417],[865,535],[566,575]]):plane([[254,520],[310,513],[389,560],[301,578]]))} inscription>{moduleIndex===5?<h3 className={styles.bibleTitle}><svg viewBox="0 0 480 160" aria-label="Holy Bible"><defs><filter id="bible-thread-age"><feTurbulence baseFrequency=".09" numOctaves="2" seed="17" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs><text x="240" y="108" textAnchor="middle" fill="currentColor" stroke="#d4b87d" strokeWidth="1.1" strokeDasharray="1.3 2.1" paintOrder="stroke" filter="url(#bible-thread-age)">Holy Bible</text></svg></h3>:<><FieldKitCoverInscription course={fieldKitCourse} title={reportTitle || (moduleIndex===1?"Spiritual Gifts":"A Faithful Next Step")} learnerName={learnerName}/></>}</BookPage>
        </g>}
        {pages && <g className={styles.book} role="button" tabIndex={0} aria-label={`Read the scene book: ${title}`} onClick={()=>dialog.current?.showModal()} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();dialog.current?.showModal();}}}>
          <BookPage geometry={pages[0]} mobileText={trail==="gifts"&&[2,3].includes(moduleIndex)?selectedLessonTitle||moduleTitle:undefined}>
            {report?<><span className={styles.eyebrow}>DISCOVER YOUR DIVINE DESIGN</span><svg viewBox="0 0 200 250" className={styles.botanical} aria-hidden="true"><path d="M100 230Q80 140 114 30M100 170Q20 140 35 110Q85 106 100 170M105 130Q170 90 169 65Q112 64 105 130M109 82Q60 45 77 24Q112 29 109 82" fill="none" stroke="currentColor" strokeWidth="3"/></svg><small>A gentle mirror for growth</small></>:vine?<><span className={styles.eyebrow}>REMAIN IN ME</span><svg viewBox="0 0 240 300" className={styles.cross} aria-label="Hand-drawn cross on a hill"><path d="M8 276Q115 174 231 278M119 218L116 45M78 91L157 87M119 218L122 46M80 95L156 91" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg></>:<><span className={styles.eyebrow}>{verse&&moduleIndex===4?"A QUIET JOURNAL ENTRY":verse?"FRUIT OF THE SPIRIT":"LEARNED BY DOING"}</span><h3>{title}</h3><p>{verse?fruitOfTheSpirit: sceneExcerpt(text)}</p>{verse&&<small>Galatians 5:22–23</small>}</>}
          </BookPage>
          <BookPage geometry={pages[1]} cover={report} mobileText={trail==="gifts"&&[2,3].includes(moduleIndex)?"Practice with\nhumility.\n\nNotice the\nfruit.":undefined}>
            {report?<><span className={styles.eyebrow}>DYDD · FIELD REPORT</span><span className={styles.coverMark}>❧</span><h3>{title}</h3><span className={styles.coverRule}/><p>{learnerName||"Your personal formation journey"}</p><small>REFLECT · RECEIVE · GROW</small></>:vine?<><h3>John 15:5</h3><p>{vineVerse}</p><small>Abide before striving.</small></>:verse?<><h3>{moduleIndex===4?"Today, I will remain.":"Keep in step with the Spirit"}</h3><p>{moduleIndex===4?"Let love become visible in the ordinary moments of this day.":"Against such things there is no law."}</p><small>Galatians 5:22–23</small></>:<><h3>{title}</h3><p>{sceneExcerpt(text,240)||sceneExcerpt(text)}</p><small>Practice with humility. Notice the fruit.</small></>}
          </BookPage>
        </g>}
        {fruitful&&moduleIndex===1&&<Ants x={771} y={681} angle={-9}/>}
        {fruitful&&moduleIndex===2&&<><text x="225" y="337" transform="rotate(-64 225 337)" className={styles.engraving}>Galatians 5:22–23</text><Ants x={554} y={574} angle={-5}/></>}
        {trail==="gifts"&&[2,4].includes(moduleIndex)&&(()=>{const jungle=moduleIndex===2;const name=jungle?"gifts-trail-vine":"gifts-fire-vine";const [x,y,width,height]=jungle?[171,128,251,127]:[553,0,44,156];return <g aria-hidden="true" pointerEvents="none"><image href={`/brand/trail-nature/${name}-repair.png`} x={x} y={y} width={width} height={height}/><image href={`/brand/trail-nature/${name}.png`} x={x} y={y} width={width} height={height} className={styles.hangingVine} style={{transformOrigin:`${x+width/2}px ${y}px`}}/></g>;})()}
        {practice&&<>
          <g transform="translate(190 1105) rotate(-25)" aria-hidden="true"><ellipse rx="4" ry="6" fill="#a42e1f"/><path d="M0 -5V6" stroke="#1e1a15"/><circle cy="-6" r="2.6"/>{[-2,2].map(x=><circle key={x} cx={x} cy="1" r="1"/>)}</g>
          {[0,1].map(i=><g key={i} transform={`translate(${490+i*123} ${514-i*39})`} aria-hidden="true"><g className={styles.butterfly} style={{"--delay":`${-i*4.7}s`,"--duration":`${11.7+i*2.6}s`} as CSSProperties}><image href="/brand/trail-nature/woodland-butterfly.svg" x="-9" y="-7" width="18" height="14" className={styles.wings}/></g></g>)}
        </>}
        {fruitful&&moduleIndex===4&&<>
          <Vapour x={869} y={495} width={35} height={73}/>
          <g aria-hidden="true"><ellipse cx="1167" cy="768" rx="13" ry="3" fill="#302b14" opacity=".26"/><image href="/brand/trail-nature/painted-mango.png" x="1155" y="741" width="24" height="28"/></g>
        </>}
        {trail==="gifts"&&moduleIndex===4&&<><Vapour x={584} y={300} width={84} height={157} smoke/>{[0,1,2,3,4].map(i=><circle key={i} cx={608+i*6} cy={482-i%2*13} r={1.1+i%2*.4} className={styles.ember} style={{"--delay":`${-i*1.37}s`,"--drift":`${i%2?-15:11}px`} as CSSProperties}/>)}</>}
        {trail==="gifts"&&moduleIndex===5&&<g className={styles.river} aria-hidden="true"><image href="/brand/trail-nature/river-water.png" x="550" y="379" width="570" height="180"/></g>}
        {/* Alpha-masked source foliage, not circular moving background windows. */}
        {!artwork&&!(trail==="gifts"&&moduleIndex===2)&&foliage[natureKey]?.map(([x,y,width,height],i)=><image key={`${natureKey}-${i}`} aria-hidden="true" href={`/brand/trail-nature/${natureKey}-leaf-${i}.png`} x={x} y={y} width={width} height={height} className={styles.leaf} style={{"--delay":`${-i*3.1}s`,"--duration":`${8.3+i*2.7}s`,transformOrigin:`${x+width/2}px ${y}px`} as CSSProperties}/>)}
      </svg>
    </div>

    <dialog ref={dialog} className={styles.reader} aria-label={title} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}><button type="button" onClick={()=>dialog.current?.close()} aria-label="Close scene book">×</button><p className={styles.eyebrow}>{report?"PERSONAL FIELD REPORT":fruitful&&moduleIndex===4?"PORCH JOURNAL":"TRAIL BOOK"}</p><h2>{title}</h2>{report&&learnerName&&<p>{learnerName}</p>}{fieldKitCourse === "designpd" && <p><a href="/courses/report/designpd">Open my saved DesignPD report</a></p>}{vine&&<svg viewBox="0 0 160 120" width="120" aria-label="Hand-drawn cross on a hill"><path d="M5 115Q80 60 155 115M80 93V12M56 36H104" stroke="currentColor" fill="none" strokeWidth="2"/></svg>}<p>{text}</p>{verse&&<p>Against such things there is no law.</p>}{(verse||vine)&&<small>{title}</small>}{practice&&<p>Source: the currently selected lesson in Learned by Doing.</p>}</dialog>
  </div>;
}
