import { notFound } from "next/navigation";
import { sandbox2SceneReviewEnabled } from "@/lib/basecamp/scene-review";
import { OutfitterRoom } from "@/components/outfitter-room";
export const metadata = { title: "The Outfitter · DYDD Sandbox 2" };
export default async function OutfitterPage() {
 if (!await sandbox2SceneReviewEnabled()) notFound();
 return <OutfitterRoom />;
}
