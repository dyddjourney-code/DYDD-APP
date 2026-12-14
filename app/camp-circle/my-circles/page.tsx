import { Suspense } from "react";
import Link from "next/link";
import CircleOperationsWorkspace from "@/components/circle-operations-workspace";
import { testBillingEnabled } from "@/lib/commerce/test-billing-config";
import { isSandbox } from "@/lib/environment";
import MyCirclesWorkspace from "@/components/my-circles-workspace";
import { isReviewRequest } from "@/lib/review/heather";
import { isOwnerPreviewRequest } from "@/lib/owner-preview";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isDyddAdminEmail } from "@/lib/admin-access";
export const dynamic = "force-dynamic";
export default async function MyCirclesPage({ searchParams }: { searchParams: Promise<{ review?: string; key?: string }> }) {
  const params = await searchParams;
  const sandbox = isSandbox();
  const savedReview = sandbox && (isReviewRequest(params) || isOwnerPreviewRequest(params));
  const { data: { user } } = await (await createSupabaseServerClient()).auth.getUser();
  const owner = sandbox && user?.email_confirmed_at && isDyddAdminEmail(user.email);
  return <>
    {owner && !savedReview && <aside className="journey-shell"><Link className="button secondary" href="/camp-circle/saved" prefetch={false}>Open my old sandbox Circles</Link><p>Your older owner-review plans are saved separately from your signed-in account Circles.</p></aside>}
    <Suspense fallback={<main className="journey-shell"><p>Loading your Circles…</p></main>}>
      {sandbox && !savedReview ? <CircleOperationsWorkspace testPurchases={testBillingEnabled()}/> : <MyCirclesWorkspace testPurchases={testBillingEnabled()}/>}
    </Suspense>
  </>;
}
