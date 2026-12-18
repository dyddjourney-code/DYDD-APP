import { SiteMap } from "./site-map";
import Link from "next/link";

export function FruitLifeMiniFooter() {
  return (
    <footer className="fruitlife-mini-footer" aria-label="Fruitful Life 360 support links">
      <Link href="/contact">Contact</Link>
      <Link href="/privacy">Privacy Policy</Link>
      <Link href="/terms">Terms of Service</Link>
      <SiteMap/>
    </footer>
  );
}
