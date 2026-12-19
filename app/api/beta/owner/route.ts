import {timingSafeEqual} from 'node:crypto';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {betaRuntime,sandbox2BetaSignupLink} from '@/lib/beta/access';
import {sendResendEmail} from '@/lib/email/resend';
export const dynamic='force-dynamic';
const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
export async function POST(request:Request){
 const secret=process.env.DYDD_SANDBOX2_BETA_OWNER_KEY||'',submitted=request.headers.get('authorization')?.replace(/^Bearer /,'')||'';
 if(!betaRuntime()||secret.length<40||Buffer.byteLength(submitted)!==Buffer.byteLength(secret)||!timingSafeEqual(Buffer.from(submitted),Buffer.from(secret)))return json({error:'Not authorized.'},401);
 if(Number(request.headers.get('content-length')||0)>5000)return json({error:'Request too large.'},413);
 try{
 const raw=await request.text();if(raw.length>5000)return json({error:'Request too large.'},413);
 const input=JSON.parse(raw),db=createSupabaseAdminClient(),table='dydd_s2_beta_invitations';
 if(input.action==='list'){
 const found=await db.from(table).select('id,recipient_email,recipient_name,created_at,redeemed_at,revoked_at,invitation_sent_at').eq('environment','sandbox2').order('created_at',{ascending:false}).limit(500);
 if(found.error)throw Error('Invitations could not be loaded.');return json({invitations:found.data,link:sandbox2BetaSignupLink});}
 if(input.action==='create'){
 const email=String(input.recipient_email||'').trim().toLowerCase(),name=String(input.recipient_name||'').trim();
 if(email.length>254||!/^\S+@\S+\.\S+$/.test(email)||!name||name.length>120)return json({error:'Enter a valid email and name (up to 120 characters).'},400);
 const found=await db.from(table).select('id').eq('recipient_email',email).is('revoked_at',null).maybeSingle();if(found.error)throw Error('Existing invitation could not be checked.');
 if(!found.data){const saved=await db.from(table).insert({recipient_email:email,recipient_name:name,environment:'sandbox2'});if(saved.error&&saved.error.code!=='23505')throw Error('Invitation could not be saved.');}
 return json({message:'Sandbox2 invitation ready. No email sent. Use the invited email; free beta access activates after verification and ordinary sign-in.',link:sandbox2BetaSignupLink});}
 if(input.action==='assign_rate'){
 const email=String(input.recipient_email||'').trim().toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(email)||email.length>254||typeof input.enabled!=='boolean'||typeof input.reason!=='string'||input.reason.trim().length<8||input.reason.trim().length>500)return json({error:'Choose an exact recipient email and an audit reason of 8–500 characters.'},400);
 // The authenticated, pinned private owner proxy is the authority. Never trust a
 // submitted actor UUID; map it to the pre-existing verified Sandbox2 owner.
 const {assignSandbox2OwnerDiscount}=await import('@/lib/beta/billing-access');
 const id=await assignSandbox2OwnerDiscount({actorId:'bf8d59a6-69f6-4b30-82ad-fa722c3879a4',email,enabled:input.enabled,reason:input.reason.trim()});
 return json({link:sandbox2BetaSignupLink,message:input.enabled?'Audited owner base rate enabled: $2.99/month or $29.99/year for the next eligible TEST checkout. My Circles remains separate; existing subscriptions and free grants are unchanged.':'Owner-selected base rate disabled for new checkout. Existing paid subscriptions, independent free grants and saved work are unchanged.',assignment_id:id});
 }
 if(!uuid(input.id))return json({error:'Invalid invitation.'},400);
 if(input.action==='revoke'){
 const saved=await db.from(table).update({revoked_at:new Date().toISOString()}).eq('id',input.id).eq('environment','sandbox2').is('revoked_at',null).is('redeemed_at',null).select('id').maybeSingle();if(saved.error)throw Error('Revocation could not be saved.');return json({message:saved.data?'Unused Sandbox2 invitation revoked.':'Already redeemed or revoked. Existing access was not changed.'});}
 if(input.action==='send'){
 if(!uuid(input.request_id))return json({error:'Invalid send request.'},400);
 const found=await db.from(table).select('*').eq('id',input.id).eq('environment','sandbox2').is('revoked_at',null).is('redeemed_at',null).single();if(found.error||!found.data)throw Error('Only an active unused invitation can be emailed.');
 const invite=found.data;
 const text=`You are invited to the DYDD Sandbox2 free beta.\n\nCreate or sign in to your account: ${sandbox2BetaSignupLink}\n\nUse this exact invited email address: ${invite.recipient_email}. Confirm your email, then sign in with your password. Your personal beta tools, courses and assessments are included without payment or a card; assessment prerequisites and private data permissions still apply. This invitation does not grant owner/admin access or access to the published app or original sandbox. Existing sandbox passwords are shared.\n\nCreating this invitation did not send email. This welcome was explicitly requested by the owner.`;
 const escaped=text.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]!));
 const sent=await sendResendEmail({to:invite.recipient_email,subject:'Your DYDD Sandbox2 free beta invitation',text,html:`<div style="white-space:pre-wrap;font:16px system-ui">${escaped}</div>`,idempotencyKey:`s2-beta-welcome:${input.id}:${input.request_id}`});
 if(sent.sent){const saved=await db.from(table).update({invitation_sent_at:new Date().toISOString()}).eq('id',input.id).is('revoked_at',null);if(saved.error)throw Error('Provider accepted; invitation status needs reconciliation. Do not resend blindly.');}
 return json({message:sent.sent?'Welcome accepted by provider. Inbox delivery is not confirmed.':sent.message||'Email not accepted. Retry the same request only.'});}
 return json({error:'Unsupported action.'},400);
 }catch{return json({error:'The beta request could not be completed. Refresh to check saved status before retrying.'},503);}
}
