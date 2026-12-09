import type { CSSProperties } from "react";
import styles from "./field-kit-hut-nature.module.css";
/** Source-extracted decorative foliage and book pigment, registered to gifts-2.webp.
 * Mount alongside the full-viewport scene art, not inside the report/book surface. */
export function FieldKitHutNature() {
 return <div className={styles.layer} data-field-kit-hut-nature aria-hidden="true"><div className={styles.canvas}>
  <img className={styles.books} src="/brand/trail-nature/hut-book-colors.webp" alt="" draggable={false}/>
  {["hut-vine","hut-left-fern","hut-left-leaf","hut-right-leaf","hut-right-fern"].map((name,i)=><div key={name} className={styles.patch} data-hut-foliage={name} style={{maskImage:`url('/brand/trail-nature/${name}.webp')`,"--period":`${7.7+i*1.31}s`,"--phase":`${-i*2.17}s`,"--origin":i===0?"24% 17%":i<3?"3% 70%":"96% 67%"} as CSSProperties}><img src={`/brand/trail-nature/${name}.webp`} alt="" draggable={false}/></div>)}
 </div></div>;
}
