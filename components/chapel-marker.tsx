import styles from "./chapel-marker.module.css";

// Registered to supporting timber in the original 1672 × 941 scene images.
// Station: directly below its existing lantern; desk: adjacent counter posts.
const mounts = {
 station: [[302, 337, 40]],
 desk: [[844, 741, 38], [468, 741, 38]],
 classroom: [[1080, 370, 32]],
 fireside: [[458, 355, 32]],
} as const;
type ChapelEntryScene = keyof typeof mounts;
export function ChapelMarker({scene,onEnter}:{scene:ChapelEntryScene;onEnter:()=>void}) {
 return <>{mounts[scene].map(([x,y,w],i)=><button key={i} type="button" className={styles.marker} data-chapel-marker={scene} data-chapel-mount={i} aria-label={scene==="desk"?`Enter Chapel — ${i===0?"right":"left"} counter post`:"Enter Chapel"} title="Enter Chapel" onClick={onEnter} style={{left:`${x/16.72}%`,top:`${y/9.41}%`,width:`${w/16.72}%`,aspectRatio:"815 / 1406"}}><img src="/brand/chapel/marker-bronze.png" alt="" width={815} height={1406} draggable={false}/></button>)}</>;
}
