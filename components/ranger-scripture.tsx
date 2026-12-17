"use client";

import { useRef, useState } from "react";
import styles from "./ranger-scripture.module.css";

// Full carved-panel bounds traced on the unchanged 1672 × 941 desk artwork.
// References confirmed against scripts/sandbox2-ranger-scripture-carving.py.
const carvings = [
  { reference: "Ephesians 2:10", bounds: [153, 751, 286, 139], text: "For we are God’s handiwork, created in Christ Jesus to do good works, which God prepared in advance for us to do." },
  { reference: "John 15:5", bounds: [543, 751, 281, 139], text: "“I am the vine; you are the branches. If you remain in me and I in you, you will bear much fruit; apart from me you can do nothing." },
  { reference: "1 Peter 4:10", bounds: [916, 751, 272, 139], text: "Each of you should use whatever gift you have received to serve others, as faithful stewards of God’s grace in its various forms." },
  { reference: "John 15:8", bounds: [1286, 751, 289, 139], text: "This is to my Father’s glory, that you bear much fruit, showing yourselves to be my disciples." },
] as const;

export function RangerScripture() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState<(typeof carvings)[number]>(carvings[0]);
  function close() { dialog.current?.close(); }
  return <>
    {carvings.map(item => <button key={item.reference} type="button" className={styles.carving} data-scripture-carving={item.reference} aria-label={`Read ${item.reference}`} aria-haspopup="dialog" onClick={e => { opener.current = e.currentTarget; setSelected(item); dialog.current?.showModal(); }} style={{left:`${item.bounds[0]/16.72}%`,top:`${item.bounds[1]/9.41}%`,width:`${item.bounds[2]/16.72}%`,height:`${item.bounds[3]/9.41}%`}} />)}
    <dialog ref={dialog} className={styles.dialog} data-ranger-scripture aria-labelledby="ranger-scripture-reference" aria-describedby="ranger-scripture-text" onClose={() => opener.current?.focus({preventScroll:true})} onKeyDown={e => { if(e.key === "Tab") {e.preventDefault();e.currentTarget.querySelector("button")?.focus();} }} onClick={e => { if(e.target !== e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(); }}>
      <h2 id="ranger-scripture-reference">{selected.reference} <span>· NIV</span></h2>
      <p id="ranger-scripture-text">{selected.text}</p>
      <button type="button" onClick={close}>Close</button>
    </dialog>
  </>;
}
