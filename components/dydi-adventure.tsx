"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ReviewAwareLink } from "@/components/review-aware-link";
import { ArrivalReliefMap } from "@/components/arrival-relief-map";
import { RangerReadingBook } from "@/components/ranger-reading-book";
import { RangerCounter, RangerPortrait } from "@/components/ranger-counter";
import { CourseBook, type CourseBookSummary } from "@/components/course-book";
import styles from "./dydi-adventure.module.css";
import { useNaturalLampFlicker } from "./use-natural-lamp-flicker";
import { BaseCampArrival, isLearnerArrival, type ArrivalStatus } from "./base-camp-arrival";
import { FieldKitJournal } from "./field-kit-journal";
import { DiscoveryWaterfall } from "./discovery-waterfall";
import { FiresideAtmosphere } from "./fireside-atmosphere";
import { WaypointsAtmosphere, WaypointsBook } from "./waypoints-overlook";
import { HubNature } from "./hub-nature";
import { FieldNotesScene } from "./field-notes-scene";
import { RangerWelcome } from "./ranger-welcome";
import { ChapelMarker } from "./chapel-marker";
import { BaseCampNature } from "./base-camp-nature";

export type SceneStop = "chapel" | "camp" | "station" | "desk" | "relief" | "classroom" | "fieldkit" | "fieldnotes" | "fireside" | "waypoints";
export type SceneRequest = { stop: SceneStop; serial: number };
type Camera = "rest" | "steps" | "hallway" | "leftHall" | "map" | "book" | "journal" | "fieldtable" | "depart" | "uphill";
const titles: Record<SceneStop,string> = {chapel:"Chapel",camp:"Welcome to Base Camp",station:"Ranger Station",desk:"Ranger Desk",relief:"Discovery Map",classroom:"Discovery Center",fieldkit:"Field Kit",fieldnotes:"Field Notes",fireside:"Fireside",waypoints:"Waypoints"};
const art = {waypoints:"/brand/waypoints/overlook.webp",fireside:"/brand/fireside/clearing.webp",desk:"/brand/environments/ranger-desk-counter.webp",camp:"/brand/sandbox2-jungle.webp",station:"/brand/environments/ranger.webp",classroom:"/brand/environments/archive-closed-trails-20261202.webp",fieldkit:"/brand/environments/fieldkit-window-corner.webp"};
// Coordinates are percentages of the approved 1672 × 941 artwork, not the viewport.
const lanterns = {waypoints:[],fireside:[],desk:[[50.4,15.4],[34.3,22],[75.3,22],[12.3,56.5]],fieldkit:[[48.65,15.0],[58.23,27.43],[85.84,10.44],[77.57,27.61]],camp:[[65.4,39.8],[69.2,39],[70.8,42.1],[81,36.8],[86.3,38.7],[75.96,42.24],[40.2,51.4],[77,28.4]],station:[[49.8,16.1],[21.5,30.5],[37.2,25.5],[61.5,25.5],[89.8,50.5],[11.3,13.5]],classroom:[[64,14.5],[55,23.8],[49.2,33.2],[63.8,33.2],[81.2,18],[41,45]]};

/** Presentation only: camera crops of approved art; no account/progress writes. */
export function DydiAdventure({sceneAccess,arrivalStatus,onPassport,onProfile,dock,request,onScene,courses}:{sceneAccess:boolean;arrivalStatus:ArrivalStatus|null;dock?:React.ReactNode;onProfile:()=>void;courses:readonly CourseBookSummary[];onPassport:()=>void;request?:SceneRequest|null;onScene?:(stop:SceneStop)=>void}) {
  const params=useSearchParams();
  const ownLocation=useRef<string|null>(null);
  const bookHistory=useRef(false);
  const restoreBookFocus=useRef(false);
  const urlStop=params.get("scene");
  const sceneFromUrl:SceneStop=sceneAccess&&["camp","station","desk","relief","classroom","fieldkit","fieldnotes","fireside","waypoints","chapel"].includes(urlStop??"")?urlStop as SceneStop:"camp";
  function locate(next:SceneStop){const url=new URL(location.href);url.searchParams.set("scene",next);url.searchParams.delete("book");ownLocation.current=url.search;history.pushState(null,"",url.pathname+url.search+url.hash);}
  const atmosphere=useRef<HTMLElement>(null);
  const handoff=useRef<HTMLElement|null>(null);
  const settling=useRef<Animation[]>([]);
  const enterPending=useRef(false);
  const pendingAction=useRef<(()=>void)|null>(null);
  const [stop,setStop]=useState<SceneStop>(sceneFromUrl);
  const [camera,setCamera]=useState<Camera>("rest");
  const [destination,setDestination]=useState<SceneStop|null>(null);
  const [reduced,setReduced]=useState(false);
  const [ready,setReady]=useState(false);
  const [book,setBook]=useState(sceneAccess&&["classroom","fieldkit","waypoints"].includes(sceneFromUrl)&&params.get("book")==="open");
  const heading=useRef<HTMLHeadingElement>(null);
  const opener=useRef<HTMLElement|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const version=useRef(0);
  const reducedRef=useRef(false);
  const current=useRef<SceneStop>(sceneFromUrl);
  const chapelReturn=useRef<SceneStop>("station");
  const pendingFocus=useRef(false);
  const requestSeen=useRef(0);
  const target=useRef<SceneStop|null>(null);
  const scene=stop==="waypoints"?"waypoints":stop==="fireside"?"fireside":stop==="desk"?"desk":stop==="camp"?"camp":stop==="classroom"?"classroom":stop==="fieldkit"?"fieldkit":"station";
  const walking=destination!==null;
  useNaturalLampFlicker(atmosphere, stop);
  function clearHandoff(){handoff.current?.remove();handoff.current=null;for(const a of settling.current)a.cancel();settling.current=[];}
  function cancel(){version.current++;if(timer.current)clearTimeout(timer.current);pendingAction.current=null;enterPending.current=false;clearHandoff();}
  function retainDeparture(){
    const host=atmosphere.current;
    const source=host?.querySelector<HTMLElement>("[data-scene-frame], [data-map-scene]");
    if(!host||!source)return;
    const box=source.getBoundingClientRect(),parent=host.getBoundingClientRect();
    const shell=document.createElement("div");
    shell.dataset.travelGhost="";shell.setAttribute("aria-hidden","true");shell.inert=true;
    Object.assign(shell.style,{position:"absolute",left:`${box.left-parent.left}px`,top:`${box.top-parent.top}px`,width:`${box.width}px`,height:`${box.height}px`,overflow:"hidden",pointerEvents:"none",zIndex:"2"});
    const clone=source.cloneNode(true) as HTMLElement;
    // Pin the real departure crop. CSS keyed on the old stop/camera ceases to
    // match after arrival, so inheriting it would visibly snap the ghost back.
    const originalPlane=source.querySelector<HTMLElement>("[data-scene-plane]");
    const clonePlane=clone.querySelector<HTMLElement>("[data-scene-plane]");
    if(originalPlane&&clonePlane){const css=getComputedStyle(originalPlane);Object.assign(clonePlane.style,{position:css.position,left:css.left,top:css.top,width:css.width,height:css.height,translate:css.translate,transform:css.transform,transformOrigin:css.transformOrigin,transition:"none"});}
    const originalMap=source.querySelector<HTMLElement>("[data-arrival-map]");
    const cloneMap=clone.querySelector<HTMLElement>("[data-arrival-map]");
    if(originalMap&&cloneMap){const css=getComputedStyle(originalMap);Object.assign(cloneMap.style,{transform:css.transform,opacity:css.opacity,animation:"none"});}
    clone.querySelectorAll("button, nav, h1, details, [role=status]").forEach(e=>e.remove());
    clone.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));
    Object.assign(clone.style,{width:"100%",height:"100%",minHeight:"0",margin:"0"});
    shell.append(clone);host.append(shell);clone.scrollLeft=source.scrollLeft;handoff.current=shell;
  }
  function arrive(next:SceneStop, immediate=false){
    cancel();
    if(!immediate&&!reducedRef.current&&next!==current.current){retainDeparture();enterPending.current=true;}
    target.current=null;current.current=next;pendingFocus.current=true;
    setStop(next);setCamera("rest");setDestination(null);onScene?.(next);
  }
  function schedule(fn:()=>void,ms:number,run:number){timer.current=setTimeout(()=>{if(version.current===run)fn();},ms);}
  function cameraFrames(fn:()=>void,run:number, duration=780){
    // Give the committed source plane a paint before starting its 780ms clock.
    // Otherwise a cold compositor can consume the timer before frame one.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(version.current===run)schedule(fn,duration,run);}));
  }
  function travel(next:SceneStop){
    if(!sceneAccess)return;
    if(next==="chapel"||current.current==="chapel"){
      if(next==="chapel")chapelReturn.current=current.current;
      locate(next);setBook(false);arrive(next,true);return;
    }
    if(current.current==="fieldnotes"){
      try{const frame=atmosphere.current?.querySelector<HTMLIFrameElement>("[data-field-notes-overlay] iframe");const guard=(frame?.contentWindow as (Window&{fieldNotesCanLeave?:()=>boolean})|null)?.fieldNotesCanLeave;if(guard&&guard()===false)return;}catch{}
    }
    // Coalesce rapid input until the visible arrival completes; never tear a
    // partially dissolved / zooming composite away from under the next trip.
    if(settling.current.length){pendingAction.current=()=>travel(next);return;}
    locate(next);
    cancel();setBook(false);target.current=next;
    if(reducedRef.current||next===current.current){arrive(next);return;}
    const run=version.current;
    setDestination(next);
    // Source-registered travel: the Ranger Desk takes a two-leg walk into the back-left passage.
    setCamera(current.current==="camp"?"steps":next==="fieldkit"?"fieldtable":next==="classroom"?"hallway":next==="desk"&&current.current==="station"?"leftHall":next==="relief"?"map":next==="waypoints"?"uphill":"depart");
    cameraFrames(()=>arrive(next),run,current.current==="station"&&next==="desk"?1250:780);
  }

  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>{reducedRef.current=media.matches;setReduced(media.matches);if(media.matches){const queued=pendingAction.current;pendingAction.current=null;clearHandoff();if(target.current)arrive(target.current);else queued?.();}};
    update();media.addEventListener("change",update);setReady(true);
    for(const src of Object.values(art)){const img=new Image();img.src=src;}
    return()=>{media.removeEventListener("change",update);cancel();};
  },[]);
  useEffect(()=>{if(ownLocation.current===location.search){ownLocation.current=null;return;}if(sceneFromUrl!==current.current||target.current)arrive(sceneFromUrl,true);if(params.get("book")!=="open"){setBook(false);setCamera("rest");if(bookHistory.current){bookHistory.current=false;restoreBookFocus.current=true;}}else if(sceneAccess&&["classroom","fieldkit","waypoints"].includes(sceneFromUrl))setBook(true);},[sceneFromUrl,params,sceneAccess]);
  useEffect(()=>{if(request&&request.serial!==requestSeen.current){requestSeen.current=request.serial;travel(request.stop);}},[request]);
  useLayoutEffect(()=>{if(!book&&camera!=="book"&&restoreBookFocus.current){restoreBookFocus.current=false;requestAnimationFrame(()=>requestAnimationFrame(()=>opener.current?.focus({preventScroll:true})));}},[book,camera]);
  // Portrait rooms keep the original immersive crop, with native horizontal
  // exploration rather than shrinking the whole room into a thumbnail.
  useLayoutEffect(()=>{
    if(!["camp","station","classroom","fieldkit","desk","fireside","waypoints","chapel"].includes(stop))return;
    const frame=atmosphere.current?.querySelector<HTMLElement>("[data-scene-frame]");
    const plane=frame?.querySelector<HTMLElement>("[data-scene-plane]");
    if(!frame||!plane)return;
    const position=()=>{frame.scrollLeft=matchMedia(stop==="camp"?"(max-width:700px)":"(max-width:700px), (max-aspect-ratio:6/5)").matches?plane.offsetWidth*(stop==="camp"?.738:stop==="classroom"?.46:stop==="fieldkit"?.35:stop==="desk"?.6:stop==="fireside"?.48:stop==="waypoints"?.47:stop==="chapel"?.5:.55)-frame.clientWidth/2:0;};
    position();window.addEventListener("resize",position);
    return()=>window.removeEventListener("resize",position);
  },[stop]);
  useLayoutEffect(()=>{if(!walking&&pendingFocus.current){heading.current?.focus({preventScroll:true});pendingFocus.current=false;}},[stop,walking]);
  useLayoutEffect(()=>{
    if(!enterPending.current)return;
    enterPending.current=false;
    const plane=atmosphere.current?.querySelector<HTMLElement>("[data-scene-plane], [data-map-scene]");
    const ghost=handoff.current;
    if(!plane||reducedRef.current){clearHandoff();return;}
    const base=getComputedStyle(plane).transform;
    const arrival=plane.animate([{transform:`${base==="none"?"":base} scale(1.18)`},{transform:base}],{duration:620,easing:"cubic-bezier(.16,1,.3,1)"});
    settling.current=[arrival];
    if(ghost){const dissolve=ghost.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(1.09)"}],{duration:440,easing:"ease-out",fill:"forwards"});settling.current.push(dissolve);}
    arrival.onfinish=()=>{const queued=pendingAction.current;pendingAction.current=null;clearHandoff();queued?.();};
  },[stop]);
  function openBook(){
    if(!sceneAccess)return;
    if(settling.current.length){pendingAction.current=openBook;return;}
    bookHistory.current=true;
    const url=new URL(location.href);url.searchParams.set("book","open");ownLocation.current=url.search;history.pushState(null,"",url.pathname+url.search+url.hash);
    opener.current=document.activeElement as HTMLElement;cancel();
    if(reducedRef.current||current.current==="waypoints"){setBook(true);return;}
    setCamera(current.current==="fieldkit"?"journal":"book");const run=version.current;cameraFrames(()=>setBook(true),run);
  }
  function closeBook(){if(bookHistory.current){bookHistory.current=false;history.back();}else {const url=new URL(location.href);url.searchParams.delete("book");history.replaceState(null,"",url.pathname+url.search+url.hash);}restoreBookFocus.current=true;cancel();setBook(false);setCamera("rest");}
  return <section ref={atmosphere} className={`${styles.adventure} ${reduced?styles.quiet:""}`} data-stop={stop} data-ready={ready} data-destination={destination??""} data-motion={reduced?"reduced":"full"} data-camera={camera} aria-labelledby="adventure-title">
    {sceneAccess&&stop==="chapel"?<div className={`${styles.sceneFrame} ${styles.chapelFrame}`} data-scene-frame data-chapel>
      <div className={styles.chapelPlane} data-scene-plane><img src="/brand/chapel/chapel-scene.png" alt="A quiet timber chapel with its original stained-glass side windows, wooden cross, mountain view, individual armchairs and short benches" width={1672} height={941} className={styles.art} fetchPriority="high" draggable={false}/></div>
      <h1 ref={heading} tabIndex={-1} id="adventure-title" className={styles.chapelTitle}>Chapel</h1>
      <button type="button" className={styles.chapelReturn} onClick={()=>travel(chapelReturn.current)}>← Back to {titles[chapelReturn.current]}</button>
    </div>:sceneAccess&&stop==="fieldnotes"?<FieldNotesScene onReturn={()=>travel("classroom")}/>:sceneAccess&&stop==="relief"?<div className={styles.mapScene} data-map-scene>
      <h1 ref={heading} tabIndex={-1} id="adventure-title" className={styles.mapTitle}>Discovery Map</h1>
      <ArrivalReliefMap reducedMotion={reduced} onOrient={place=>travel(place==="desk"?"station":"camp")} onPassport={onPassport} onWaypoints={()=>travel("waypoints")}/>
      {sceneAccess&&<div className={styles.destinationDock}>{dock}</div>}
    </div>:<>
      <div className={styles.sceneFrame} data-scene-frame>
        <div key={scene} className={styles.camera} data-scene-plane data-art={scene}>
          <img className={styles.art} data-source-book={scene==="classroom"?"closed":undefined} src={art[scene]} alt={scene==="waypoints"?"A quiet hillside overlook with a three-sided trail shelter, cold stone fire ring and a winding path toward Discover Your Divine Design peak":scene==="fireside"?"The original lakeside Fireside clearing, with a campfire, seats, water and forest":scene==="desk"?"A welcoming timber Ranger Desk counter in the same forest station, with maps spread out and folded maps ready to take":scene==="fieldkit"?"A close-up writing table beneath the Discovery Center window, with a leather journal, expedition finds and the waterfall outside":scene==="camp"?"Forest walkway leading to the Ranger Station steps":scene==="station"?"Ranger Station with a relief map table, back-left Ranger Desk hallway, back-right Discovery Center passage and a relief map table":"Discovery Center with a closed Trails book on the reading desk"} width={scene==="fireside"?1200:1672} height={scene==="fireside"?675:941} fetchPriority="high" draggable={false}/>
          {sceneAccess&&!walking&&(stop==="station"||stop==="desk"||stop==="classroom"||stop==="fireside")&&<ChapelMarker scene={stop} onEnter={()=>travel("chapel")}/>}
          {scene==="desk"&&<RangerPortrait/>}
          {scene==="station"&&<img className={styles.curiosities} data-ranger-curiosities src="/brand/environments/ranger-natural-history-overlay.webp" alt="" aria-hidden="true" draggable={false} width={1672} height={941}/>}
          {scene==="station"&&<div inert={walking} style={{display:"contents"}}><RangerReadingBook scene="station"/></div>}
          <div className={styles.daylight} data-daylight={scene} aria-hidden="true"/>
          {scene==="camp"&&<BaseCampNature/>}
          <HubNature scene={scene}/>
          {scene==="waypoints"&&<WaypointsAtmosphere/>}
          {scene==="fireside"&&<FiresideAtmosphere navigable={sceneAccess&&!walking} onWaypoints={()=>travel("waypoints")}/>}
          {(scene==="classroom"||scene==="fieldkit")&&<DiscoveryWaterfall scene={scene}/>}
          <div className={styles.emission} data-lamp-emission aria-hidden="true">{scene!=="fieldkit"&&scene!=="desk"&&lanterns[scene].map(([x,y],i)=><img key={i} src={`/brand/lighting/${scene==="camp"?"camp":scene==="station"?"ranger":"archive"}-${i+1}.webp`} alt="" draggable={false} style={{left:`${x}%`,top:`${y}%`,width:`${2*(scene==="camp"?[.65,.5,.45,.7,.45,.4,.4,3.3][i]:scene==="station"&&i===5?1.6:scene==="classroom"&&i===5?.8:i===0?.8:.5)}%`,height:`${2*(scene==="camp"?[1.6,1.4,1.2,1.9,1.3,.95,1.2,2.3][i]:scene==="station"&&i===5?.32:scene==="classroom"&&i===5?.3:i===0?1.8:1.1)}%`,animationDelay:`${-i*.39}s`}}/>)}</div>
          <div className={styles.lanterns} aria-hidden="true" data-lanterns>{lanterns[scene].map(([x,y],i)=><i key={`${scene}-${i}`} data-candlelight={`${scene}-${i+1}`} data-light-kind={scene==="station"&&i===5?"wall-bar":"lantern"} style={{left:`${x}%`,top:`${y}%`,animationDelay:`${-i*1.7}s`}}/>)}</div>
          {/* The forward timber occludes the shutter light behind it. */}
          {scene==="camp"&&<img className={styles.stationSign} src="/brand/environments/ranger-hanging-sign.webp" alt="DYDD Ranger Station — weathered wood suspended from the upper roof-support crossbeam" width={370} height={300} draggable={false}/>}
          {sceneAccess&&!walking&&stop==="camp"&&<button className={styles.stationEntrance} aria-label="Enter Ranger Station" onClick={()=>travel("station")}>Enter <span aria-hidden="true">→</span></button>}
          {sceneAccess&&!walking&&stop==="station"&&<RangerWelcome/>}
          {sceneAccess&&!walking&&stop==="station"&&<nav className={styles.objects} aria-label="Ranger Station actions">
            <button className={styles.mapObject} onClick={()=>travel("relief")}>Discovery Map</button>
            <button className={styles.deskObject} onClick={()=>travel("desk")}><span aria-hidden="true">← </span>Ranger Desk</button>
            <button className={styles.hallObject} onClick={()=>travel("classroom")}>Discovery Center <span aria-hidden="true">→</span></button>
          </nav>}
          {sceneAccess&&!walking&&["station","classroom","desk"].includes(stop)&&<ReviewAwareLink className={styles.outfitterObject} data-outfitter-entry={stop} href="/outfitter">Outfitter</ReviewAwareLink>}
          {sceneAccess&&!walking&&stop==="waypoints"&&<button className={styles.waypointsOpen} aria-haspopup="dialog" onClick={openBook}>Open Waypoints</button>}
          {sceneAccess&&!walking&&stop==="classroom"&&<button className={styles.bookObject} data-explore-courses disabled={camera==="book"} aria-haspopup="dialog" onClick={openBook}>Explore trails</button>}
          {sceneAccess&&!walking&&stop==="classroom"&&<button className={styles.fieldNotesObject} data-field-notes-table onClick={()=>travel("fieldnotes")}>Field Notes <span aria-hidden="true">↗</span></button>}
          {sceneAccess&&!walking&&stop==="classroom"&&<button className={styles.fieldKitObject} data-fieldkit-table onClick={()=>travel("fieldkit")}>Field Kit <span aria-hidden="true">↗</span></button>}
          {sceneAccess&&!walking&&stop==="desk"&&<RangerCounter onMap={()=>travel("relief")}/>}{sceneAccess&&!walking&&stop==="fieldkit"&&<button className={styles.journalObject} data-open-journal disabled={camera==="journal"} aria-haspopup="dialog" onClick={openBook}>Open your journal</button>}
        </div>
        <div className={styles.shade} aria-hidden="true"/>
        {sceneAccess&&!walking&&["camp","station","classroom","fieldkit","desk","fireside","waypoints","chapel"].includes(stop)&&<p className={styles.roomPanHint}>Scroll or swipe to look around <span aria-hidden="true">↔</span></p>}
        <h1 ref={heading} tabIndex={-1} id="adventure-title" className={styles.title}>{titles[stop]}</h1>

        {(!sceneAccess||(!walking&&stop==="camp"))&&<>
          {!sceneAccess&&<BaseCampArrival status={arrivalStatus}/>}
        </>}
        {sceneAccess&&walking&&<div className={styles.arrival} role="status">{destination==="waypoints"?"Following the hillside trail to Waypoints":destination==="fireside"?"Approaching Fireside":destination==="camp"?"Returning to Base Camp":destination==="station"?"Entering Ranger Station":destination==="classroom"?"Entering Discovery Center":destination==="fieldkit"?"Approaching the Field Kit table":destination==="desk"?"Through the left hallway to Ranger Desk":"Approaching Discovery Map"}<button onClick={()=>arrive(destination!,true)}>Skip movement</button></div>}
        {sceneAccess&&<div className={styles.destinationDock}>{dock}</div>}
      </div>
    </>}
    {sceneAccess&&!walking&&<footer className={styles.sceneSupport} aria-label="Ranger Station support"><ReviewAwareLink href="https://app.discoverdivine.design/contact">Contact</ReviewAwareLink><ReviewAwareLink href="https://app.discoverdivine.design/privacy">Privacy Policy</ReviewAwareLink><ReviewAwareLink href="https://app.discoverdivine.design/terms">Terms of Service</ReviewAwareLink></footer>}
    {sceneAccess&&["classroom","fieldkit","relief","fireside","waypoints","desk"].includes(stop)&&!walking&&<button type="button" className={styles.sceneBack} onClick={()=>travel(stop==="fieldkit"?"classroom":stop==="waypoints"?"fireside":"station")} aria-label={`Back to ${stop==="fieldkit"?"Discovery Center":stop==="waypoints"?"Fireside":"Ranger Station"}`}>←</button>}
    {sceneAccess&&book&&(stop==="waypoints"?<WaypointsBook onClose={closeBook} signedIn={isLearnerArrival(arrivalStatus)}/>:stop==="fieldkit"?<FieldKitJournal arrivalStatus={arrivalStatus} onClose={closeBook}/>:<CourseBook courses={courses} onClose={closeBook}/>)}
  </section>;
}
