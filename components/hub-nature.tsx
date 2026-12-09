import type { CSSProperties } from "react";
import s from "./hub-nature.module.css";

type Scene = "camp" | "station" | "desk" | "classroom" | "fieldkit" | "fireside" | "waypoints" | "live";
// Native 1672×941 coordinates. Station insects stay in the back window LEFT of
// the open doorway; desk insect stays within the large central window.
const butterflies: Partial<Record<Scene, readonly (readonly [number, number, number])[]>> = {
  station: [[41.8,39.3,0],[44.7,35.7,1]], desk: [[52.4,38.5,2]], live: [[92,44,3]],
};
const leaves = {
  classroom: [["discovery-leaf-a",279,112,24,46],["discovery-leaf-b",302,117,27,34],["discovery-leaf-c",384,268,35,25]],
  fieldkit: [["fieldkit-leaf-a",45,269,127,84],["fieldkit-leaf-b",275,363,66,34],["fieldkit-leaf-c",257,14,25,32]],
} as const;
const glass = {desk:[[50.4,15.4,3.1,6.8],[34.3,22,1.3,3.8],[75.3,22,1.3,3.8],[12.3,56.5,2.2,6.2]],fieldkit:[[48.65,15,1.2,3.5],[58.23,27.43,.9,2.3],[85.84,10.44,2.4,6.2],[77.57,27.61,.9,2.3]]} as const;
const box = (x:number,y:number,w:number,h:number):CSSProperties => ({left:`${x/16.72}%`,top:`${y/9.41}%`,width:`${w/16.72}%`,height:`${h/9.41}%`});
/** Decorative only. Every animated texture has a stationary source-alpha mask;
 * no image foundation, timber, bank or window frame is transformed. */
export function HubNature({scene}:{scene:Scene}) {
 return <div className={s.nature} data-hub-nature={scene} aria-hidden="true">
  {(scene==="desk"||scene==="fieldkit")&&<div className={s.glass} data-lamp-emission>{glass[scene].map(([x,y,w,h],i)=><img key={i} src={`/brand/hub-nature/${scene}-glass-${i}.png`} alt="" style={{left:`${x-w/2}%`,top:`${y-h/2}%`,width:`${w}%`,height:`${h}%`}}/>)}</div>}
  {butterflies[scene]?.map(([x,y,index])=><span key={index} data-hub-butterfly className={s.butterfly} style={{left:`${x}%`,top:`${y}%`,"--period":`${13.7+index*2.83}s`,"--phase":`${-index*3.7}s`,"--flap":`${.29+index*.037}s`} as CSSProperties}><img src="/brand/trail-nature/woodland-butterfly.svg" alt="" draggable={false}/></span>)}
  {scene==="camp"&&<>
   {[[14,76],[19,82],[24,72],[28,87],[20,91],[31,77],[9,85]].map(([x,y],i)=><i key={i} data-camp-firefly className={s.firefly} style={{left:`${x}%`,top:`${y}%`,"--period":`${5.3+i*.831}s`,"--phase":`${-i*1.927}s`} as CSSProperties}/>)}
   {[["camp-stream",450,665,145,145],["camp-stream-low",474,802,105,139]].map(([name,x,y,w,h],i)=><div key={name} className={s.waterMask} data-camp-stream style={{...box(+x,+y,+w,+h),maskImage:`url('/brand/hub-nature/${name}.png')`}}>{[0,1].map(n=><img key={n} src={`/brand/hub-nature/${name}.png`} alt="" draggable={false} style={{animationDelay:`${-n*2.1-i*.7}s`}}/>)}</div>)}
  </>}
  {(scene==="classroom"||scene==="fieldkit")&&leaves[scene].map(([name,x,y,w,h],i)=><div key={name} data-window-leaf={name} className={s.leafMask} style={{...box(x,y,w,h),maskImage:`url('/brand/hub-nature/${name}.png')`,"--period":`${6.9+i*2.17}s`,"--phase":`${-i*2.3}s`} as CSSProperties}><img src={`/brand/hub-nature/${name}.png`} alt="" draggable={false}/></div>)}
  {scene==="classroom"&&<img className={s.bookTitle} src="/brand/hub-nature/book-dydd.png" alt="" style={box(834,548,83,13)}/>}
 </div>;
}
