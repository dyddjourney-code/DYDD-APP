import styles from "./ranger-reading-book.module.css";

export type RangerReadingBookScene = "station" | "classroom" | "fieldkit" | "desk";

/** Mount directly inside the scene's positioned 1672 × 941 art plane, after its art.
 * Perspective, page blocks, wear and contact shadows are baked into transparent assets.
 * Authentic portrait front cover; subtle unlettered edges until actual spine art is verified.
 * Author link matches app/gear/page.tsx.
 */
export function RangerReadingBook({ scene }: { scene: RangerReadingBookScene }) {
  return (
    <div className={`${styles.object} ${styles[scene]}`} data-ranger-reading-book={scene}>
      {/* Native img deliberately preserves this small transparent scene object. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.art}
        src={`/brand/adventure/reading-books/${scene}.webp`}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <a
        className={styles.link}
        href="https://www.amazon.com/author/john-willoughby"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discover Your Divine Design by John Willoughby — view the author's books on Amazon (opens in a new tab)"
      />
    </div>
  );
}
