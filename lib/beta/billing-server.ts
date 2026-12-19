import 'server-only';
import type Stripe from 'stripe';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {hasLifetimePersonalAccess} from '@/lib/commerce/personal-access';
import {getTestStripe} from '@/lib/commerce/test-billing-config';
import {assertSandbox2Billing,billingCatalog,selectBillingSpec,validateBillingPrice,sandbox2BillingOrigin,type BillingCapability,type BillingInterval,type BillingSpec} from './billing-config';
import {ownerDiscountAssignment,sandbox2BaseAccess,sandbox2FullFree,sandbox2QualifyingParticipants} from './billing-access';
export const s2BillingApp='dydd_sandbox2_test_v1';
export type BillingOrder={id:string;user_id:string;capability:BillingCapability;catalog_key:string;price_id:string;product_id:string;amount:number;currency:string;interval:BillingInterval;tier:string;owner_assignment_id:string|null;qualifying_count:number;checkout_session_id:string|null;subscription_id:string|null;customer_id:string|null;status:string};
export const stripeId=(v:string|{id:string}|null|undefined)=>typeof v==='string'?v:v?.id;
export function storedSpec(order:BillingOrder):BillingSpec{
 const spec=billingCatalog[order.catalog_key];
 if(!spec||spec.capability!==order.capability||spec.price!==order.price_id||spec.product!==order.product_id||spec.amount!==order.amount||spec.interval!==order.interval||spec.tier!==order.tier||order.currency!=='usd'||spec.tier==='owner_selected'&&!order.owner_assignment_id)throw Error('Unrecognized Sandbox2 order.');
 return spec;
}
export async function billingOrder(id:string){
 const r=await createSupabaseAdminClient().from('dydd_s2_billing_orders').select('*').eq('id',id).single();
 if(r.error||!r.data)throw Error('Sandbox2 order unavailable.');
 const order=r.data as BillingOrder;storedSpec(order);return order;
}
export function validateSubscriptionIdentity(sub:Stripe.Subscription,order:BillingOrder){
 const spec=storedSpec(order),item=sub.items.data[0];
 if(sub.livemode!==false||sub.metadata.app!==s2BillingApp||sub.metadata.order_id!==order.id||sub.metadata.user_id!==order.user_id||sub.metadata.capability!==order.capability||sub.metadata.interval!==order.interval||sub.metadata.rate_tier!==order.tier||sub.items.has_more||sub.items.data.length!==1||item.quantity!==1||item.price.id!==order.price_id||order.subscription_id&&order.subscription_id!==sub.id||order.customer_id&&order.customer_id!==stripeId(sub.customer))throw Error('Sandbox2 subscription identity mismatch.');
 validateBillingPrice(item.price,spec);
 if(sub.discounts.length||sub.trial_start||sub.trial_end)throw Error('Unexpected subscription discount or trial.');
}
export async function ownedSandbox2Subscriptions(stripe:Stripe,userId:string){
 assertSandbox2Billing();
 const r=await createSupabaseAdminClient().from('dydd_s2_billing_orders').select('*').eq('user_id',userId).not('subscription_id','is',null).order('created_at',{ascending:false}).limit(100);
 if(r.error||r.data?.length===100)throw Error('Sandbox2 subscriptions require review.');
 const result=[];
 for(const row of r.data||[]){const order=row as BillingOrder,sub=await stripe.subscriptions.retrieve(order.subscription_id!);validateSubscriptionIdentity(sub,order);result.push({order,sub});}
 return result;
}
export async function startSandbox2Checkout(user:{id:string;email?:string},capability:BillingCapability,interval:BillingInterval){
 assertSandbox2Billing();
 if(await sandbox2FullFree(user.id))throw Error('Your full Sandbox2 access already includes Circles. No checkout is needed.');
 if(capability==='base'&&await hasLifetimePersonalAccess(user.id))throw Error('Your base access is already included. No payment is needed.');
 if(!process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET?.startsWith('whsec_'))throw Error('TEST checkout awaits its configured signed webhook. No access or payment has been started.');
 const stripe=getTestStripe(),db=createSupabaseAdminClient();
 if(capability==='circles'&&!await sandbox2BaseAccess(user.id))throw Error('Start your separate base membership first.');
 // Also protect legacy active/past-due personal and leadership subscriptions: no implicit migration.
 const legacy=await db.from('dydd_test_billing_orders').select('subscription_id').eq('user_id',user.id).eq('capability',capability==='base'?'personal':'circle_leadership').not('subscription_id','is',null);
 if(legacy.error)throw Error('Existing subscription check unavailable.');
 for(const row of legacy.data||[]){const sub=await stripe.subscriptions.retrieve(row.subscription_id!);if(sub.livemode!==false)throw Error('Non-TEST subscription refused.');if(!['canceled','incomplete_expired'].includes(sub.status))throw Error('Your existing membership must end before starting a replacement.');}
 for(const {sub,order} of await ownedSandbox2Subscriptions(stripe,user.id)){
 if(order.capability!==capability)continue;
 if(!['canceled','incomplete_expired'].includes(sub.status))throw Error('This membership already has a subscription. Manage it before starting another.');
 // Ended subscriptions retain historical fulfillment but release only the same-family purchase lock.
 if(order.status==='paid'){const changed=await db.from('dydd_s2_billing_orders').update({status:'ended'}).eq('id',order.id).eq('status','paid');if(changed.error)throw Error('Ended subscription could not be reconciled.');}
 }
 const assignment=capability==='base'?await ownerDiscountAssignment(user.id):null;
 const count=capability==='circles'?await sandbox2QualifyingParticipants(user.id):0;
 const spec=selectBillingSpec(capability,interval,Boolean(assignment),count);
 validateBillingPrice(await stripe.prices.retrieve(spec.price),spec);
 const product=await stripe.products.retrieve(spec.product);if(product.deleted||product.livemode!==false||!product.active)throw Error('TEST product verification failed.');
 const prior=await db.from('dydd_s2_billing_orders').select('*').eq('user_id',user.id).eq('capability',capability).eq('status','open').maybeSingle();
 if(prior.error)throw Error('Sandbox2 checkout storage unavailable.');
 let order=prior.data as BillingOrder|null;
 if(order){
 storedSpec(order);
 if(order.catalog_key!==spec.key||order.owner_assignment_id!==(assignment?.id||null))throw Error('An open checkout uses a different rate. Let it expire before changing plans.');
 if(order.checkout_session_id){
 const session=await stripe.checkout.sessions.retrieve(order.checkout_session_id);
 if(session.livemode!==false||session.client_reference_id!==user.id||session.metadata?.order_id!==order.id||session.metadata?.app!==s2BillingApp)throw Error('Existing checkout identity mismatch.');
 if(session.status==='open'&&session.url)return session.url;
 if(session.status==='complete')throw Error('Payment is being verified. Refresh your membership shortly.');
 const expired=await db.from('dydd_s2_billing_orders').update({status:'expired'}).eq('id',order.id).eq('status','open');if(expired.error)throw Error('Expired checkout could not be reconciled.');order=null;
 }
 }
 if(!order){
 const created=await db.from('dydd_s2_billing_orders').insert({user_id:user.id,capability,catalog_key:spec.key,price_id:spec.price,product_id:spec.product,amount:spec.amount,interval:spec.interval,tier:spec.tier,owner_assignment_id:assignment?.id||null,qualifying_count:count}).select('*').single();
 if(created.error)throw Error(created.error.code==='23505'?'Checkout is already starting in another tab. Retry shortly.':'Sandbox2 checkout could not be saved.');order=created.data as BillingOrder;
 }
 const metadata={app:s2BillingApp,order_id:order.id,user_id:user.id,capability,rate_tier:spec.tier,interval:spec.interval};
 const origin=sandbox2BillingOrigin();
 const session=await stripe.checkout.sessions.create({mode:'subscription',client_reference_id:user.id,customer_email:user.email,metadata,subscription_data:{metadata},line_items:[{price:spec.price,quantity:1}],payment_method_types:['card'],success_url:origin+'/hq?checkout=returned#purchases',cancel_url:origin+'/hq?checkout=cancelled#purchases'}, {idempotencyKey:`dydd-s2-test-checkout-${order.id}`});
 if(session.livemode!==false||!session.url||new URL(session.url).hostname!=='checkout.stripe.com'||session.client_reference_id!==user.id)throw Error('TEST checkout response verification failed.');
 const saved=await db.from('dydd_s2_billing_orders').update({checkout_session_id:session.id}).eq('id',order.id).eq('status','open');if(saved.error)throw Error('Checkout could not be linked. Retry safely.');
 return session.url;
}
