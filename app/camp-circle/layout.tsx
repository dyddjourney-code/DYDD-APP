import type { ReactNode } from "react";
import { CampCirclesClearing } from "@/components/camp-circles-clearing";

/** Original route children stay intact; this shared scene persists across Circle navigation. */
export default function CampCircleLayout({children}:{children:ReactNode}) {
  return <CampCirclesClearing>{children}</CampCirclesClearing>;
}
