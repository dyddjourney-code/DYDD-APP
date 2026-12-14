import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isSandbox } from "@/lib/environment";
import CircleOperationsWorkspace from "@/components/circle-operations-workspace";
import { ownerWorkspaceActor } from "@/lib/circles/owner-workspace";
export const dynamic="force-dynamic";
export default async function CircleOwnerPage(){if(!isSandbox())notFound();const ownerWorkspace=Boolean(await ownerWorkspaceActor());return <Suspense fallback={<main className="journey-shell">Loading Circle approvals…</main>}><CircleOperationsWorkspace ownerView ownerWorkspace={ownerWorkspace}/></Suspense>;}
