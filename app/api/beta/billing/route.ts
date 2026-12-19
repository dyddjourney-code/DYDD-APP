import {BillingHttpError,billingReply,billingUser} from '@/lib/beta/billing-http';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {getTestStripe} from '@/lib/commerce/test-billing-config';
import {ownedSandbox2Subscriptions} from '@/lib/beta/billing-server';
import {ownerDiscountAssignment,sandbox2BaseAccess,sandbox2CirclesAccess,sandbox2FullFree,sandbox2QualifyingParticipants} from '@/lib/beta/billing-access';
export const runtime='nodejs';
export async function GET(request:Request){try{
 const user=await billingUser(request),betaFree=await sandbox2FullFree(user.id),baseActive=await sandbox2BaseAccess(user.id),circlesActive=await sandbox2CirclesAccess(user.id),assignment=await ownerDiscountAssignment(user.id),qualifyingParticipants=await sandbox2QualifyingParticipants(user.id);
 const legacy=await createSupabaseAdminClient().from('dydd_test_billing_orders').select('id',{count:'exact',head:true}).eq('user_id',user.id).not('subscription_id','is',null);if(legacy.error)throw Error('Existing subscription history unavailable.');
 const legacySubscriptionsPresent=Boolean(legacy.count);
 let configured=false,subscriptions:unknown[]=[];
 try{const stripe=getTestStripe();subscriptions=(await ownedSandbox2Subscriptions(stripe,user.id)).map(({order,sub})=>({id:sub.id,capability:order.capability,status:sub.status,cancelAtPeriodEnd:sub.cancel_at_period_end,periodEnd:new Date(sub.items.data[0].current_period_end*1000).toISOString()}));configured=Boolean(process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET?.startsWith('whsec_'));}catch{/* Access is independent of checkout provider readiness. */}
 return billingReply({baseActive,circlesActive,ownerDiscountEligible:Boolean(assignment),qualifyingParticipants,subscriptions,legacySubscriptionsPresent,betaFree,configured,checkoutReady:configured,paymentsAvailable:configured,mode:'test'});
 }catch(error){if(error instanceof BillingHttpError)return billingReply({error:error.message},error.status);return billingReply({error:'Sandbox2 TEST billing is not configured or your account could not be verified.'},503);}}
