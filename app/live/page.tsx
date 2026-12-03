import { LiveClearing } from "@/components/live-clearing";
import { FiresideHub } from "@/components/fireside-hub";
import { isSandbox } from "@/lib/environment";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export default function LivePage(){if(!isSandbox())notFound();return <LiveClearing><FiresideHub/></LiveClearing>;}
