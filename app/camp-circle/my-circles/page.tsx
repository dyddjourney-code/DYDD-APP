import { Suspense } from "react";
import CircleOperationsWorkspace from "@/components/circle-operations-workspace";
import { testBillingEnabled } from "@/lib/commerce/test-billing-config";
import { isSandbox } from "@/lib/environment";
import MyCirclesWorkspace from "@/components/my-circles-workspace";
import { ownerWorkspaceActor } from "@/lib/circles/owner-workspace";
export const dynamic = "force-dynamic";
export default async function MyCirclesPage({searchParams}:{searchParams:Promise<{account?:string}>}){
 const params=await searchParams;
 const ownerWorkspace=params.account!=="1"&&Boolean(await ownerWorkspaceActor());
 return <Suspense fallback={<main className="journey-shell"><p>Loading your Circles…</p></main>}>{isSandbox()?<CircleOperationsWorkspace ownerWorkspace={ownerWorkspace} testPurchases={!ownerWorkspace&&testBillingEnabled()}/>:<MyCirclesWorkspace testPurchases={testBillingEnabled()}/>}</Suspense>;
}
