import { notFound } from "next/navigation";
import { sandbox2SceneReviewEnabled } from "@/lib/basecamp/scene-review";
import { ScriptureMemory } from "@/components/outfitter-scripture-memory";
export const metadata = { title: "Scripture Memory · The Outfitter" };
export default async function ScriptureMemoryPage() {
 if (!await sandbox2SceneReviewEnabled()) notFound();
 return <ScriptureMemory />;
}
