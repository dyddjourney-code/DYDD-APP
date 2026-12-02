import type { CSSProperties } from "react";
import styles from "./discovery-waterfall.module.css";
const registrations={classroom:{name:"discovery",box:[340,225,46,85]},fieldkit:{name:"fieldkit",box:[384,135,64,113]}} as const;
/** Measured water-only source pixels. The window, rock and trees remain still. */
export function DiscoveryWaterfall({scene}:{scene:keyof typeof registrations}) {
 const {name,box:[x,y,w,h]}=registrations[scene];const src=`/brand/nature/${name}-fall.png`;
 return <div className={styles.fall} data-discovery-waterfall={scene} aria-hidden="true" style={{left:`${x/1672*100}%`,top:`${y/941*100}%`,width:`${w/1672*100}%`,height:`${h/941*100}%`,maskImage:`url('${src}')`} as CSSProperties}>{[0,1,2].map(i=><img key={i} src={src} alt="" draggable={false} style={{animationDelay:`${-i*1.1}s`}}/>)}</div>;
}
