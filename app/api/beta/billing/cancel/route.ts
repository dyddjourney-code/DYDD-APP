import {BillingHttpError,billingBody,billingReply,billingUser} from '@/lib/beta/billing-http';
import {getTestStripe} from '@/lib/commerce/test-billing-config';
import {ownedSandbox2Subscriptions} from '@/lib/beta/billing-server';
export const runtime='nodejs';
export async function POST(request:Request){try{
 const user=await billingUser(request,true),body=await billingBody(request);
 if(!body||Object.keys(body).length!==1||typeof body.subscriptionId!=='string')throw Error('Choose your subscription.');
 const stripe=getTestStripe(),owned=(await ownedSandbox2Subscriptions(stripe,user.id)).find(s=>s.sub.id===body.subscriptionId);
 if(!owned||!['active','past_due','unpaid','paused'].includes(owned.sub.status))throw Error('A current subscription belonging to your account is required.');
 const sub=await stripe.subscriptions.update(owned.sub.id,{cancel_at_period_end:true},{idempotencyKey:`s2-cancel-at-period-end-${owned.sub.id}`});
 if(sub.livemode!==false||!sub.cancel_at_period_end)throw Error('TEST cancellation could not be confirmed.');
 return billingReply({cancelAtPeriodEnd:true});
 }catch(error){if(error instanceof BillingHttpError)return billingReply({error:error.message},error.status);return billingReply({error:error instanceof Error?error.message:'TEST cancellation unavailable.'},503);}}
