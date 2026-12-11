import styles from "./care-lantern.module.css";

/** Decorative trail lantern; its containing guide button provides the accessible name. */
export function CareLantern() {
  return <img className={styles.lantern} src="/brand/care-lantern.svg" width={36} height={48} alt="" aria-hidden="true" draggable={false} />;
}
