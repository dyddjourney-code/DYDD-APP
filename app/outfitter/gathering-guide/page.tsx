import { notFound } from "next/navigation";
import { sandbox2SceneReviewEnabled } from "@/lib/basecamp/scene-review";
import { GatheringGuide } from "@/components/gathering-guide";
export const metadata = { title: "Gathering Guide · Outfitter", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default async function GatheringGuidePage({ searchParams }: { searchParams: Promise<{ invite?: string; token?: string; group?: string }> }) {
  if (!await sandbox2SceneReviewEnabled()) notFound();
  const rawParams = await searchParams;
  const params = { ...rawParams, invite: rawParams.invite || rawParams.token };
  return <GatheringGuide inviteToken={params.invite} initialGroupId={params.group} />;
}
