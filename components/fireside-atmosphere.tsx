import type { CSSProperties } from "react";
import { ReviewAwareLink } from "./review-aware-link";
import s from "./fireside-atmosphere.module.css";

// All coordinates follow the approved artwork, including its native phone pan.
const patches = [
  ["lantern",910,389,19,29], ["flame",585,378,53,79],
  ["smoke",588,292,64,99], ["right-vine",1160,137,39,220],
  ["left-vine",252,43,22,189], ["camp",977,287,32,18],
  ["reflection",982,323,25,31], ["group",809,240,37,19],
  ["group-reflection",810,328,32,57],
] as const;
const fireflies = [[212,265,3.1,-1.8],[243,245,3.8,-.6],[186,290,2.7,-2.1],[530,158,3.6,-.9],[1033,205,2.9,-1.6],[1082,501,3.9,-2.8]];
const sparks = [[601,373,2.7,-.2],[624,359,3.8,-1.4],[614,345,3.1,-2.2],[594,388,2.4,-.9],[638,376,3.6,-2.7]];
function point(x:number,y:number,d:number,delay:number):CSSProperties {return {left:`${x/12}%`,top:`${y/6.75}%`,animationDuration:`${d}s`,animationDelay:`${delay}s`};}
export function FiresideAtmosphere({navigable=true}:{navigable?:boolean}) {
 return <div className={s.scene} data-fireside-atmosphere>
  <div className={s.ambient} aria-hidden="true">
   {patches.map(([name,x,y,w,h])=><img key={name} className={s.patch} data-fireside-patch={name} src={`/brand/fireside/${name}.webp`} alt="" draggable={false} style={{left:`${x/12}%`,top:`${y/6.75}%`,width:`${w/12}%`,height:`${h/6.75}%`}}/>)}
   {fireflies.map(([x,y,d,t],i)=><i key={`fly${i}`} className={s.firefly} style={point(x,y,d,t)}/>)}
   {sparks.map(([x,y,d,t],i)=><i key={`spark${i}`} className={s.spark} style={point(x,y,d,t)}/>)}
   {[0,1].map(i=><img key={i} className={s.leaf} src="/brand/fireside/leaf.webp" alt="" draggable={false} style={{left:`${i?87:63}%`,top:`${i?54.5:51.5}%`,animationDuration:`${i?5.8:5.3}s`,animationDelay:`${i?-3.1:-.7}s`}}/>)}
  </div>
  {navigable&&<nav className={s.links} aria-label="Explore Fireside">
   <ReviewAwareLink className={s.waypoints} href="/waypoints"><span aria-hidden="true">↖</span> Waypoints</ReviewAwareLink>
   <ReviewAwareLink className={s.live} href="/live">Live Fireside <span aria-hidden="true">↘</span></ReviewAwareLink>
   <ReviewAwareLink className={s.circles} href="/camp-circle">Camp Circles <span aria-hidden="true">→</span></ReviewAwareLink>
  </nav>}
 </div>;
}
