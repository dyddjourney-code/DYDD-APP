"use client";
import type { CSSProperties } from "react";
import styles from "./trail-scene-details.module.css";
/** Same existing translucent cup vapour asset and animation as other scenes. */
export function SceneVapour({x,y,width,height}:{x:number;y:number;width:number;height:number}) {
 return <g aria-hidden="true">{[0,1,2].map(i=><image key={i} href="/brand/trail-nature/soft-vapour.png" x={x} y={y} width={width} height={height} className={styles.steam} style={{"--delay":`${-i*2.3}s`} as CSSProperties}/>)}</g>;
}
