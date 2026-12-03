import { FiresidePoints } from "./fireside-points";
import { ReviewAwareLink } from "./review-aware-link";
import s from "./fireside-atmosphere.module.css";

// All coordinates follow the approved artwork, including its native phone pan.
const patches = [
  ["lantern",910,389,19,29],
  ["smoke",588,292,64,99], ["right-vine",1160,137,39,220],
  ["left-vine",252,43,22,189], ["camp",977,287,32,18],
  ["reflection",982,323,25,31], ["group",809,240,37,19],
  ["group-reflection",810,328,32,57],
] as const;
export function FiresideAtmosphere({navigable=true,onWaypoints}:{navigable?:boolean;onWaypoints?:()=>void}) {
 return <div className={s.scene} data-fireside-atmosphere>
  <div className={s.ambient} aria-hidden="true">
   {patches.map(([name,x,y,w,h])=><img key={name} className={s.patch} data-fireside-patch={name} src={`/brand/fireside/${name}.webp`} alt="" draggable={false} style={{left:`${x/12}%`,top:`${y/6.75}%`,width:`${w/12}%`,height:`${h/6.75}%`}}/>)}
   <FiresidePoints/>
  </div>
  {navigable&&<nav className={s.links} aria-label="Explore Fireside">
   <ReviewAwareLink className={s.waypoints} href="/base-camp?scene=waypoints" onClick={onWaypoints?(event)=>{event.preventDefault();onWaypoints();}:undefined}><span aria-hidden="true">↖</span> Waypoints</ReviewAwareLink>
   <ReviewAwareLink className={s.live} href="/live">Live Fireside <span aria-hidden="true">↘</span></ReviewAwareLink>
   <ReviewAwareLink className={s.circles} href="/camp-circle">Camp Circles <span aria-hidden="true">→</span></ReviewAwareLink>
  </nav>}
 </div>;
}
