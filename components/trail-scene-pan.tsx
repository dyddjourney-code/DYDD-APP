"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./trail-scene-pan.module.css";
/** Presentation-only camera. Never stores position or touches learner progress. */
export function TrailScenePan({ratio,enabled}:{ratio:number;enabled:boolean}){
 const host=useRef<HTMLDivElement>(null),drag=useRef<{x:number;y:number;px:number;py:number}|null>(null);
 const [bounds,setBounds]=useState({x:0,y:0}),[position,setPosition]=useState({x:0,y:0});
 useEffect(()=>{const resize=()=>{const width=innerWidth,height=innerHeight;setBounds({x:Math.max(0,(Math.max(width,height*ratio)-width)/2),y:Math.max(0,(Math.max(height,width/ratio)-height)/2)});setPosition({x:0,y:0});};resize();window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize);},[ratio]);
 useEffect(()=>{const parent=host.current?.parentElement;if(!parent)return;parent.style.setProperty("--scene-pan-x",`${enabled?position.x:0}px`);parent.style.setProperty("--scene-pan-y",`${enabled?position.y:0}px`);return()=>{parent.style.removeProperty("--scene-pan-x");parent.style.removeProperty("--scene-pan-y");};},[position,enabled]);
 const move=(x:number,y:number)=>setPosition({x:Math.max(-bounds.x,Math.min(bounds.x,x)),y:Math.max(-bounds.y,Math.min(bounds.y,y))});
 return <div ref={host} className={styles.host} hidden={!enabled || (bounds.x<1 && bounds.y<1)} data-scene-pan>
  <div className={styles.gesture} aria-hidden="true" onPointerDown={e=>{if(e.button!==0)return;drag.current={x:e.clientX,y:e.clientY,px:position.x,py:position.y};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{const start=drag.current;if(start)move(start.px+e.clientX-start.x,start.py+e.clientY-start.y);}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>
  <div className={styles.controls} aria-label="Explore the scene">
   <span>Drag to explore</span>
   {bounds.x>1?<><button type="button" aria-label="Explore left side of scene" disabled={position.x>=bounds.x} onClick={()=>move(position.x+Math.max(80,bounds.x/2),position.y)}>←</button><button type="button" aria-label="Explore right side of scene" disabled={position.x<=-bounds.x} onClick={()=>move(position.x-Math.max(80,bounds.x/2),position.y)}>→</button></>:null}
   {bounds.y>1?<><button type="button" aria-label="Explore upper part of scene" disabled={position.y>=bounds.y} onClick={()=>move(position.x,position.y+Math.max(100,bounds.y/2))}>↑</button><button type="button" aria-label="Explore lower part of scene" disabled={position.y<=-bounds.y} onClick={()=>move(position.x,position.y-Math.max(100,bounds.y/2))}>↓</button></>:null}
   <button type="button" disabled={!position.x&&!position.y} onClick={()=>setPosition({x:0,y:0})}>Reset view</button>
  </div>
 </div>;
}
