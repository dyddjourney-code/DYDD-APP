import 'server-only';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {hasSandbox2OwnerAccess} from '@/lib/commerce/sandbox2-owner-access';
import {hasLifetimePersonalAccess} from '@/lib/commerce/personal-access';
import {betaRuntime,hasSandbox2BetaAccess} from './access';
import {assertSandbox2BillingIdentity,type BillingCapability} from './billing-config';
const rateColumns='id,user_id,recipient_email,actor_id,enabled,reason,created_at';
async function latestRate(userId:string|undefined,email:string){
 const db=createSupabaseAdminClient();
 const recipient=await db.from('dydd_s2_billing_owner_assignments').select(rateColumns).eq('recipient_email',email).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle();
 if(recipient.error)throw Error('Owner-selected rate recipient could not be verified.');
 const direct=userId?await db.from('dydd_s2_billing_owner_assignments').select(rateColumns).eq('user_id',userId).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle():{data:null,error:null};
 if(direct.error)throw Error('Owner-selected billing eligibility could not be verified.');
 return [recipient.data,direct.data].filter(Boolean).sort((a,b)=>b!.created_at.localeCompare(a!.created_at)||b!.id.localeCompare(a!.id))[0]||null;
}
export async function billingRecipientAllowed(email:string){
 if(!betaRuntime()||typeof email!=='string')return false;
 const row=await latestRate(undefined,email.trim().toLowerCase());return Boolean(row?.enabled);
}
export async function ownerDiscountAssignment(userId:string){
 assertSandbox2BillingIdentity();
 const db=createSupabaseAdminClient(),identity=await db.auth.admin.getUserById(userId),user=identity.data.user;
 if(identity.error||!user?.email_confirmed_at||user.is_anonymous||!user.email)throw Error('Verified billing identity required.');
 const email=user.email.trim().toLowerCase(),row=await latestRate(userId,email);
 if(!row?.enabled)return null;
 if(row.user_id&&row.user_id!==userId)return null;
 if(!row.user_id){
 const bound=await db.from('dydd_s2_billing_owner_assignments').update({user_id:userId}).eq('id',row.id).eq('recipient_email',email).is('user_id',null).eq('enabled',true).select(rateColumns).maybeSingle();
 if(bound.error)throw Error('Owner-selected rate could not be bound.');
 if(!bound.data){const current=await db.from('dydd_s2_billing_owner_assignments').select(rateColumns).eq('id',row.id).maybeSingle();if(current.error||current.data?.user_id!==userId)return null;}
 }
 return row;
}
export async function assignSandbox2OwnerDiscount(input:{actorId:string;userId?:string;email?:string;enabled:boolean;reason:string}){
 assertSandbox2BillingIdentity();
 if(!await hasSandbox2OwnerAccess(input.actorId))throw Error('Verified Sandbox2 owner required.');
 if(typeof input.enabled!=='boolean'||typeof input.reason!=='string'||input.reason.trim().length<8||input.reason.trim().length>500)throw Error('An audit reason of 8–500 characters is required.');
 const db=createSupabaseAdminClient();let email=input.email?.trim().toLowerCase(),userId:string|null=null;
 if(input.userId){const target=await db.auth.admin.getUserById(input.userId);if(target.error||!target.data.user?.email_confirmed_at||target.data.user.is_anonymous||!target.data.user.email)throw Error('Choose a verified account.');userId=input.userId;email=target.data.user.email.trim().toLowerCase();}
 if(!email||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('An exact recipient email is required.');
 const result=await db.rpc('dydd_s2_assign_discount_rate',{p_actor:input.actorId,p_user:userId,p_email:email,p_enabled:input.enabled,p_reason:input.reason.trim()});
 if(result.error)throw Error('Owner-selected billing assignment could not be saved.');
 return result.data as string;
}
export async function sandbox2PaidEvidence(userId:string,capability:BillingCapability,includeHistory=false){
 assertSandbox2BillingIdentity();
 const db=createSupabaseAdminClient(),r=await db.from('dydd_s2_billing_entitlements').select('active,paid,expires_at,paid_through,invalidated,order_id,subscription_id').eq('user_id',userId).eq('capability',capability);
 if(r.error)throw Error('Sandbox2 paid access could not be verified.');
 const rows=r.data||[];
 if(!rows.length)return [];
 const orders=await db.from('dydd_s2_billing_orders').select('id,status').eq('user_id',userId).in('id',rows.map(e=>e.order_id));
 if(orders.error)throw Error('Sandbox2 order access could not be verified.');
 const allowed=new Set((orders.data||[]).filter(o=>o.status!=='revoked').map(o=>o.id));
 return includeHistory?rows.map(e=>allowed.has(e.order_id)&&!e.invalidated?e:{...e,active:false,paid:false,invalidated:true,paid_through:null}):rows.filter(e=>allowed.has(e.order_id)&&!e.invalidated);
}
export async function hasSandbox2PaidAccess(userId:string,capability:BillingCapability){
 const rows=await sandbox2PaidEvidence(userId,capability),now=Date.now();
 return rows.some(e=>e.active&&e.paid&&Date.parse(e.expires_at||'')>now&&Date.parse(e.paid_through||'')>now);
}
export async function sandbox2QualifyingParticipants(userId:string){
 assertSandbox2BillingIdentity();
 const r=await createSupabaseAdminClient().rpc('dydd_s2_qualifying_participants',{leader:userId});
 if(r.error||!Number.isSafeInteger(Number(r.data))||Number(r.data)<0)throw Error('Qualifying paying participants could not be checked.');
 return Number(r.data);
}
export async function sandbox2FullFree(userId:string){return await hasSandbox2OwnerAccess(userId)||await hasSandbox2BetaAccess(userId);}
export async function sandbox2BaseAccess(userId:string){
 if(await hasLifetimePersonalAccess(userId)||await hasSandbox2PaidAccess(userId,'base'))return true;
 // Existing paid Personal subscriptions remain valid, but do not become a Circles grant.
 const r=await createSupabaseAdminClient().from('dydd_test_billing_entitlements').select('active,expires_at,dydd_test_billing_orders!inner(status)').eq('user_id',userId).eq('capability','personal').eq('active',true).neq('dydd_test_billing_orders.status','revoked');
 if(r.error)throw Error('Legacy personal access could not be verified.');
 return (r.data||[]).some(e=>!e.expires_at||Date.parse(e.expires_at)>Date.now());
}
export async function sandbox2CirclesAccess(userId:string){
 if(await sandbox2FullFree(userId))return true;
 if(!await sandbox2BaseAccess(userId))return false;
 return await hasSandbox2PaidAccess(userId,'circles')||await sandbox2QualifyingParticipants(userId)>=20;
}
