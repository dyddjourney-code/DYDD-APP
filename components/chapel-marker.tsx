import styles from "./chapel-marker.module.css";

// Complete original prop fits inside each supporting timber, in source pixels.
const mounts = { station: [313, 500, 34], desk: [844, 741, 38] } as const;
export function ChapelMarker({scene,onEnter}:{scene:"station"|"desk";onEnter:()=>void}) {
 const [x,y,w]=mounts[scene];
 return <button type="button" className={styles.marker} data-chapel-marker={scene} aria-label="Enter Chapel" title="Enter Chapel" onClick={onEnter} style={{left:`${x/16.72}%`,top:`${y/9.41}%`,width:`${w/16.72}%`,aspectRatio:"775 / 1366"}}><img src="/brand/chapel/marker.png" alt="" width={775} height={1366} draggable={false}/></button>;
}
