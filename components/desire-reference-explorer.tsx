"use client";

import { useId, useState, type CSSProperties } from "react";
import reflections from "@/content/journey/desire-reference-chart.json";
import styles from "./desire-reference-explorer.module.css";

const questions = [
  { key: "say", title: "Why I Say the Things I Do", reference: "Matthew 12:34" },
  { key: "think", title: "Why I Think the Way I Do", reference: "Hebrews 4:12" },
  { key: "live", title: "Why I Live the Way I Do", reference: "Proverbs 4:23" },
  { key: "love", title: "Why I Love the Way I Do", reference: "Colossians 3:12–14" },
] as const;

/** Reference browsing only: no assessment inference and no stored-answer mutations. */
export function DesireReferenceExplorer() {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const reflection = reflections[selected];
  return <section className={styles.explorer} aria-label="The Reflections and the Desires of the Heart reference explorer">
    <p className={styles.instruction}>Choose a reflection to explore its words, thoughts, life, and love.</p>
    <div className={styles.selectors} role="group" aria-label="Choose a reflection">
      {reflections.map((item, index) => <button key={item.name} type="button" aria-pressed={selected === index} aria-controls={id} onClick={() => setSelected(index)} style={{ "--reflection-color": item.color } as CSSProperties}>
        <span className={styles.swatch} aria-hidden="true" />{item.name}<span className={styles.selected}>{selected === index ? "Selected" : "Explore"}</span>
      </button>)}
    </div>
    <div id={id} className={styles.panel} style={{ "--reflection-color": reflection.color } as CSSProperties}>
      <h5 className={styles.name} aria-live="polite">{reflection.name}</h5>
      <div className={styles.cards}>{questions.map(question => <article key={question.key} className={styles.card}>
        <h6>{question.title}</h6><span className={styles.reference}>{question.reference}</span><p>{reflection[question.key]}</p>
      </article>)}</div>
    </div>
    <details className={styles.compare}>
      <summary>Compare all four</summary>
      <div className={styles.matrixScroll} role="region" aria-label="Compare all four reflections" tabIndex={0}>
        <table className={styles.matrix}><caption>The Reflections and the Desires of the Heart</caption>
          <thead><tr><th scope="col">Reflection</th>{questions.map(q => <th scope="col" key={q.key}>{q.title}<span>{q.reference}</span></th>)}</tr></thead>
          <tbody>{reflections.map(item => <tr key={item.name} style={{ "--reflection-color": item.color } as CSSProperties}><th scope="row">{item.name}</th>{questions.map(q => <td key={q.key}>{item[q.key]}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>;
}
