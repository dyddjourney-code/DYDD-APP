"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./trail-scene-pan.module.css";
/** Presentation-only camera. Never stores position or touches learner progress. */
export function TrailScenePan({ratio,enabled,source,zoom:wideZoom=1,narrowZoom,focusX=.5,focusY=.5}:{ratio:number;enabled:boolean;source?:string;zoom?:number;narrowZoom?:number;focusX?:number;focusY?:number}){
 const [zoom,setZoom]=useState(wideZoom);
 const [actualRatio,setActualRatio]=useState(ratio);
 useEffect(()=>{if(!source){setActualRatio(ratio);return;}const image=new Image();image.onload=()=>{if(image.naturalWidth&&image.naturalHeight)setActualRatio(image.naturalWidth/image.naturalHeight);};image.src=source;return()=>{image.onload=null;};},[source,ratio]);
 const host=useRef<HTMLDivElement>(null),drag=useRef<{x:number;y:number;px:number;py:number}|null>(null);
 const home=useRef({x:0,y:0});
 const [bounds,setBounds]=useState({x:0,y:0}),[position,setPosition]=useState({x:0,y:0});
 useEffect(()=>{const resize=()=>{const width=innerWidth,height=innerHeight;const zoom=width<700&&narrowZoom!==undefined?narrowZoom*Math.min(1,width/390):wideZoom;setZoom(zoom);const bw=Math.max(width,height*actualRatio),bh=Math.max(height,width/actualRatio),extraX=Math.max(0,bw-width/zoom),extraY=Math.max(0,bh-height/zoom);const next={x:extraX*zoom>=Math.max(96,width*.12)?extraX/2:0,y:extraY*zoom>=Math.max(96,height*.12)?extraY/2:0};setBounds(next);home.current={x:Math.max(-next.x,Math.min(next.x,(.5-focusX)*bw)),y:Math.max(-next.y,Math.min(next.y,(.5-focusY)*bh))};setPosition(home.current);};resize();window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize);},[actualRatio,source,wideZoom,narrowZoom,focusX,focusY]);
 useEffect(()=>{const parent=host.current?.parentElement;if(!parent)return;parent.style.setProperty("--scene-camera-scale",String(enabled?zoom:1));parent.style.setProperty("--scene-pan-x",`${enabled?position.x:0}px`);parent.style.setProperty("--scene-pan-y",`${enabled?position.y:0}px`);return()=>{parent.style.removeProperty("--scene-camera-scale");parent.style.removeProperty("--scene-pan-x");parent.style.removeProperty("--scene-pan-y");};},[position,enabled,zoom]);
 // Consume wheel motion only while exploring a genuinely cropped scene;
 // reader scroll and all page controls keep their native behavior.
 useEffect(()=>{const node=host.current;if(!node||!enabled||(!bounds.x&&!bounds.y))return;
  const wheel=(event:WheelEvent)=>{if((event.target as HTMLElement).closest("button"))return;const dx=bounds.x?(Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:!bounds.y?event.deltaY:0):0,dy=bounds.y?event.deltaY:0;if(!dx&&!dy)return;event.preventDefault();setPosition(current=>({x:Math.max(-bounds.x,Math.min(bounds.x,current.x-dx/zoom)),y:Math.max(-bounds.y,Math.min(bounds.y,current.y-dy/zoom))}));};
  node.addEventListener("wheel",wheel,{passive:false});return()=>node.removeEventListener("wheel",wheel);
 },[enabled,bounds,zoom]);
 const move=(x:number,y:number)=>setPosition({x:Math.max(-bounds.x,Math.min(bounds.x,x)),y:Math.max(-bounds.y,Math.min(bounds.y,y))});
 return <div ref={host} className={styles.host} hidden={!enabled || (bounds.x===0 && bounds.y===0)} data-scene-pan data-pan-x={bounds.x} data-pan-y={bounds.y}>
  <div className={styles.gesture} aria-hidden="true" onPointerDown={e=>{if(e.button!==0)return;drag.current={x:e.clientX,y:e.clientY,px:position.x,py:position.y};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{const start=drag.current;if(start)move(start.px+(e.clientX-start.x)/zoom,start.py+(e.clientY-start.y)/zoom);}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>
  <div className={styles.controls} aria-label="Explore the scene">
   {bounds.x>1?<><button type="button" aria-label="Explore left side of scene" disabled={position.x>=bounds.x} onClick={()=>move(position.x+Math.max(80,bounds.x/2),position.y)}>←</button><button type="button" aria-label="Explore right side of scene" disabled={position.x<=-bounds.x} onClick={()=>move(position.x-Math.max(80,bounds.x/2),position.y)}>→</button></>:null}
   {bounds.y>1?<><button type="button" aria-label="Explore upper part of scene" disabled={position.y>=bounds.y} onClick={()=>move(position.x,position.y+Math.max(100,bounds.y/2))}>↑</button><button type="button" aria-label="Explore lower part of scene" disabled={position.y<=-bounds.y} onClick={()=>move(position.x,position.y-Math.max(100,bounds.y/2))}>↓</button></>:null}
   <button type="button" disabled={!position.x&&!position.y} onClick={()=>setPosition(home.current)}>Reset view</button>
  </div>
 </div>;
}
