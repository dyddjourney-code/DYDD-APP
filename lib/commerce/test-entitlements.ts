import {hasSandbox2BetaAccess,betaRuntime} from '@/lib/beta/access';
import {assertSandbox2BillingIdentity} from '@/lib/beta/billing-config';
import {hasSandbox2PaidAccess,sandbox2CirclesAccess,sandbox2QualifyingParticipants} from '@/lib/beta/billing-access';
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { assertTestBilling, testBillingEnabled, type TestCapability } from "./test-billing-config";
export async function hasTestEntitlement(userId:string,capability:TestCapability,scopeId="account") {
 if((!testBillingEnabled()&&!betaRuntime())||!userId)return false;
 if(testBillingEnabled())assertTestBilling();else assertSandbox2BillingIdentity();
 if(await hasSandbox2BetaAccess(userId))return true;
 if(betaRuntime()){
 if(["personal","designpd"].includes(capability)&&await hasSandbox2PaidAccess(userId,"base"))return true;
 if(["circle_leadership","couples_circle"].includes(capability)&&await sandbox2CirclesAccess(userId))return true;
 }
 const {data,error}=await createSupabaseAdminClient().from("dydd_test_billing_entitlements").select("active,expires_at")
 .eq("user_id",userId).eq("capability",capability).eq("scope_id",scopeId).eq("active",true);
 if(error)throw new Error("Your TEST access could not be checked. Please retry.");
 return (data||[]).some(row=>!row.expires_at || Date.parse(row.expires_at)>Date.now());
}
export async function qualifyingTestParticipants(userId:string) {
 if(testBillingEnabled())assertTestBilling();else assertSandbox2BillingIdentity();
 if(betaRuntime())return sandbox2QualifyingParticipants(userId);
 const {data,error}=await createSupabaseAdminClient().rpc("dydd_test_qualifying_participants",{leader:userId});
 if(error)throw new Error("Qualifying paid participants could not be checked.");
 return Number(data||0);
}

/** Existing creator/member authorization must run first. Payments never grant Circle ownership. */
export async function hasTestCircleTools(userId:string|null,circleId:string,format:string) {
 if((!testBillingEnabled()&&!betaRuntime())||!userId)return true; // Validated private owner-preview remains a non-purchasing preview.
 const {getCircleBillingState}=await import("./circle-billing");
 return (await getCircleBillingState(userId,circleId,format)).canOperate;
}
