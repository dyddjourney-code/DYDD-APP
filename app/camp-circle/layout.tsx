import type { ReactNode } from "react";
import styles from "./circle-ui.module.css";
import { CampCirclesClearing } from "@/components/camp-circles-clearing";

/** Original route children stay intact; this shared scene persists across Circle navigation. */
export default function CampCircleLayout({children}:{children:ReactNode}) {
  return <div className={styles.surface}><CampCirclesClearing>{children}</CampCirclesClearing></div>;
}
