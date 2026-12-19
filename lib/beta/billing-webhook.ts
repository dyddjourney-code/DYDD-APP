import 'server-only';
import type Stripe from 'stripe';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {assertSandbox2Billing,validateBillingPrice} from './billing-config';
import {sandbox2QualifyingParticipants} from './billing-access';
import {billingOrder,s2BillingApp,stripeId,storedSpec,validateSubscriptionIdentity,type BillingOrder} from './billing-server';
function checked(result:{error:unknown}){if(result.error)throw Error('Sandbox2 billing write failed.');}
async function invoiceUnrefunded(stripe:Stripe,invoice:Stripe.Invoice){
 if(invoice.amount_paid===0)return true;
 const payments=await stripe.invoicePayments.list({invoice:invoice.id!,status:'paid',limit:100});
 if(payments.has_more||!payments.data.length)return false;
 let total=0;
 for(const payment of payments.data){
 if(payment.livemode!==false)return false;
 const piId=stripeId(payment.payment.payment_intent),chargeId=stripeId(payment.payment.charge);
 const pi=piId?await stripe.paymentIntents.retrieve(piId,{expand:['latest_charge']}):null;
 if(pi&&(pi.livemode!==false||pi.status!=='succeeded'||pi.currency!=='usd'))return false;
 const charge=pi&&typeof pi.latest_charge==='object'?pi.latest_charge:chargeId?await stripe.charges.retrieve(chargeId):null;
 if(!charge||charge.livemode!==false||!charge.paid||charge.currency!=='usd'||charge.amount_refunded>0||charge.disputed)return false;
 if(payment.amount_paid===null)return false;
 total+=payment.amount_paid;
 }
 return total===invoice.amount_paid;
}
/** Holds draft first: missing provider permissions/late delivery cannot silently overcharge a changed tier. */
async function reconcileCirclesRenewal(stripe:Stripe,order:BillingOrder,invoiceId:string){
 const db=createSupabaseAdminClient();
 const prior=await db.from('dydd_s2_billing_renewals').select('*').eq('invoice_id',invoiceId).maybeSingle();if(prior.error)throw Error('Renewal audit unavailable.');
 if(prior.data?.status==='applied')return;
 let invoice=await stripe.invoices.retrieve(invoiceId);
 if(invoice.livemode!==false||stripeId(invoice.parent?.subscription_details?.subscription)!==order.subscription_id)throw Error('Renewal subscription mismatch.');
 if(invoice.status!=='draft'){
 checked(await db.from('dydd_s2_billing_renewals').upsert({invoice_id:invoiceId,order_id:order.id,qualifying_count:prior.data?.qualifying_count??0,expected_amount:prior.data?.expected_amount??order.amount,status:'review'},{onConflict:'invoice_id'}));
 return; // Durable review, no entitlement; do not loop retrying a finalized invoice.
 }
 await stripe.invoices.update(invoiceId,{auto_advance:false},{idempotencyKey:`s2-renewal-hold-${invoiceId}`});
 const count=prior.data?.qualifying_count??await sandbox2QualifyingParticipants(order.user_id),amount=count>=20?0:count>=10?499:999;
 // Concurrent delivery takes the first immutable count snapshot.
 checked(await db.from('dydd_s2_billing_renewals').upsert({invoice_id:invoiceId,order_id:order.id,qualifying_count:count,expected_amount:amount,status:'pending'},{onConflict:'invoice_id',ignoreDuplicates:true}));
 const audit=await db.from('dydd_s2_billing_renewals').select('*').eq('invoice_id',invoiceId).single();if(audit.error)throw Error('Renewal snapshot unavailable.');
 const lines=await stripe.invoices.listLineItems(invoiceId,{limit:100});
 if(lines.has_more||lines.data.length!==1||lines.data[0].quantity!==1||lines.data[0].pricing?.price_details?.price!==order.price_id||invoice.currency!=='usd'||invoice.discounts.length)throw Error('Unexpected renewal invoice held for review.');
 await stripe.invoices.updateLineItem(invoiceId,lines.data[0].id,{amount:audit.data.expected_amount,discounts:'',metadata:{app:s2BillingApp,order_id:order.id,qualifying_count:String(audit.data.qualifying_count)}},{idempotencyKey:`s2-renewal-line-${invoiceId}`});
 invoice=await stripe.invoices.retrieve(invoiceId);
 if(invoice.livemode!==false||invoice.total!==audit.data.expected_amount||invoice.currency!=='usd')throw Error('Renewal amount mismatch; invoice remains held.');
 checked(await db.from('dydd_s2_billing_renewals').update({status:'applied'}).eq('invoice_id',invoiceId));
 await stripe.invoices.update(invoiceId,{auto_advance:true},{idempotencyKey:`s2-renewal-release-${invoiceId}`});
}
export async function fulfillSandbox2Subscription(stripe:Stripe,subscriptionId:string,forceInvalidate=false){
 assertSandbox2Billing();const checkedAt=new Date().toISOString();
 const sub=await stripe.subscriptions.retrieve(subscriptionId,{expand:['latest_invoice']});
 if(sub.metadata.app!==s2BillingApp||sub.livemode!==false)throw Error('Non-Sandbox2 TEST subscription refused.');
 const order=await billingOrder(sub.metadata.order_id);validateSubscriptionIdentity(sub,order);
 // Checkout must have been linked by the server; a subscription event cannot grant standalone.
 if(!order.checkout_session_id)throw Error('Checkout association pending.');
 const session=await stripe.checkout.sessions.retrieve(order.checkout_session_id,{expand:['line_items.data.price']});
 validateSession(session,order);
 if(stripeId(session.subscription)!==sub.id||stripeId(session.customer)!==stripeId(sub.customer)||session.status!=='complete')throw Error('Completed Checkout identity required.');
 const invoice=typeof sub.latest_invoice==='object'?sub.latest_invoice:null;
 const item=sub.items.data[0],end=item.current_period_end,start=item.current_period_start;
 let paid=false,invalidated=forceInvalidate||sub.status==='incomplete_expired'||sub.status==='canceled'&&end>Date.now()/1000;
 if(invoice){
 const lines=await stripe.invoices.listLineItems(invoice.id!,{limit:100});
 const line=lines.data[0];
 if(invoice.livemode!==false||stripeId(invoice.customer)!==stripeId(sub.customer)||stripeId(invoice.parent?.subscription_details?.subscription)!==sub.id||invoice.currency!=='usd'||lines.has_more||lines.data.length!==1||line.quantity!==1||line.pricing?.price_details?.price!==order.price_id||line.period.start!==start||line.period.end!==end||invoice.discounts.length||line.discount_amounts?.length)throw Error('Invoice does not match exact current membership period.');
 let expected=order.amount;
 if(order.capability==='circles'&&invoice.billing_reason==='subscription_cycle'){
 const audit=await createSupabaseAdminClient().from('dydd_s2_billing_renewals').select('*').eq('invoice_id',invoice.id!).eq('order_id',order.id).eq('status','applied').maybeSingle();
 if(audit.error||!audit.data||audit.data.expected_amount!==(audit.data.qualifying_count>=20?0:audit.data.qualifying_count>=10?499:999))throw Error('Verified Circles renewal eligibility required.');expected=audit.data.expected_amount;
 }
 if(invoice.total!==expected||invoice.amount_due!==expected||invoice.amount_paid!==(invoice.status==='paid'?expected:invoice.amount_paid)||line.amount!==expected)throw Error('Invoice amount does not match authorized rate.');
 if(order.capability==='base'&&expected<=0)throw Error('Free base invoices do not establish paying membership.');
 paid=invoice.status==='paid'&&await invoiceUnrefunded(stripe,invoice);
 if(invoice.status==='paid'&&!paid)invalidated=true;
 }
 const active=!invalidated&&sub.status==='active'&&paid&&start<=Date.now()/1000&&end>Date.now()/1000;
 checked(await createSupabaseAdminClient().rpc('dydd_s2_save_billing_entitlement',{p_order:order.id,p_subscription:sub.id,p_customer:stripeId(sub.customer),p_active:active,p_paid:paid,p_expires:new Date(end*1000).toISOString(),p_checked:checkedAt,p_invalidated:invalidated}));
}
function validateSession(session:Stripe.Checkout.Session,order:BillingOrder){
 const line=session.line_items?.data[0];
 if(session.livemode!==false||session.mode!=='subscription'||session.client_reference_id!==order.user_id||session.metadata?.app!==s2BillingApp||session.metadata.order_id!==order.id||session.metadata.user_id!==order.user_id||session.metadata.capability!==order.capability||session.metadata.interval!==order.interval||session.metadata.rate_tier!==order.tier||order.checkout_session_id!==session.id||session.line_items?.has_more||session.line_items?.data.length!==1||line?.quantity!==1||!line.price||line.price.id!==order.price_id||session.currency!=='usd'||session.amount_total!==order.amount||session.total_details?.amount_discount||session.total_details?.amount_tax)throw Error('Sandbox2 Checkout order identity mismatch.');
 validateBillingPrice(line.price,storedSpec(order));
}
export async function fulfillSandbox2Checkout(stripe:Stripe,id:string){
 const session=await stripe.checkout.sessions.retrieve(id,{expand:['line_items.data.price']});
 if(session.metadata?.app!==s2BillingApp||session.livemode!==false)throw Error('Non-Sandbox2 TEST checkout refused.');
 const order=await billingOrder(session.metadata.order_id);validateSession(session,order);
 if(session.status!=='complete'||session.payment_status!=='paid')return;
 const subId=stripeId(session.subscription);if(!subId)throw Error('Missing subscription.');await fulfillSandbox2Subscription(stripe,subId);
}
/** Called only after existing raw-body signature verification; independently refuses LIVE and wrong runtime. */
export async function handleSandbox2BillingEvent(stripe:Stripe,event:Stripe.Event){
 assertSandbox2Billing();if(event.livemode!==false)throw Error('LIVE billing refused.');
 const db=createSupabaseAdminClient(),seen=await db.from('dydd_s2_billing_events').select('id').eq('id',event.id).maybeSingle();if(seen.error)throw Error('Event replay ledger unavailable.');if(seen.data)return true;
 let handled=false;
 if(['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)){
 const s=event.data.object as Stripe.Checkout.Session;if(s.metadata?.app===s2BillingApp){handled=true;await fulfillSandbox2Checkout(stripe,s.id);}
 }else if(event.type.startsWith('customer.subscription.')){
 const s=event.data.object as Stripe.Subscription;if(s.metadata.app===s2BillingApp){handled=true;await fulfillSandbox2Subscription(stripe,s.id);}
 }else if(['invoice.created','invoice.paid','invoice.payment_failed'].includes(event.type)){
 const invoice=event.data.object as Stripe.Invoice,subId=stripeId(invoice.parent?.subscription_details?.subscription);
 if(subId){const sub=await stripe.subscriptions.retrieve(subId);if(sub.metadata.app===s2BillingApp){handled=true;
 const order=await billingOrder(sub.metadata.order_id);validateSubscriptionIdentity(sub,order);
 if(event.type==='invoice.created'&&invoice.billing_reason==='subscription_cycle'&&order.capability==='circles')await reconcileCirclesRenewal(stripe,{...order,subscription_id:sub.id},invoice.id!);
 else if(event.type!=='invoice.created')await fulfillSandbox2Subscription(stripe,subId);
 }}
 }else if(['charge.refunded','charge.dispute.created'].includes(event.type)){
 const object=event.data.object as Stripe.Charge|Stripe.Dispute;
 const charge=await stripe.charges.retrieve(event.type==='charge.refunded'?object.id:stripeId((object as Stripe.Dispute).charge)!);
 if(charge.livemode!==false)throw Error('LIVE charge refused.');
 const piId=stripeId(charge.payment_intent);
 if(piId){const payments=await stripe.invoicePayments.list({payment:{type:'payment_intent',payment_intent:piId},limit:100});if(payments.has_more)throw Error('Refund associations require review.');
 for(const p of payments.data){if(p.livemode!==false)throw Error('Non-TEST payment refused.');const invoice=await stripe.invoices.retrieve(stripeId(p.invoice)!);const id=stripeId(invoice.parent?.subscription_details?.subscription);if(id){const sub=await stripe.subscriptions.retrieve(id);if(sub.metadata.app===s2BillingApp){handled=true;await fulfillSandbox2Subscription(stripe,id,true);}}}}
 }
 if(!handled)return false;
 checked(await db.from('dydd_s2_billing_events').upsert({id:event.id,type:event.type},{onConflict:'id',ignoreDuplicates:true}));
 return true;
}
