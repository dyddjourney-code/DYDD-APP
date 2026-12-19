import {betaRecipientAllowed,sandbox2HistoricalAuthRecipient} from '@/lib/beta/access';
/** Sandbox transport is opt-in and exact-address only. Never redirects customer mail. */
export function sandboxRecipientAllowed(email: string) {
  if (process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT !== 'sandbox') return false;
  if (process.env.DYDD_SANDBOX_EMAIL_ENABLED !== 'true' || process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF !== 'atemrshtshxoqnuevvqu') return false;
  if (process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://atemrshtshxoqnuevvqu.supabase.co') return false;
  const allowed = (process.env.DYDD_SANDBOX_EMAIL_ALLOWLIST || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
  // No wildcards, domains, plus-address normalization, or configurable catch-all.
  return allowed.length <= 10 && allowed.includes(email.trim().toLowerCase());
}
export function sandboxTransportBlocked(email: string) {
  return process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT === 'sandbox' && !sandboxRecipientAllowed(email);
}

/** Activation never replays the previous sandbox queue. */
export function sandboxJobTransportBlocked(email: string, createdAt: string) {
  if (process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT !== 'sandbox') return false;
  const cutoff = Date.parse(process.env.DYDD_SANDBOX_EMAIL_ACTIVATED_AT || '');
  return sandboxTransportBlocked(email) || !Number.isFinite(cutoff) || Date.parse(createdAt) < cutoff || !Number.isFinite(Date.parse(createdAt));
}

/** Exact invited recipient only; never wildcard eligibility or shared S1 policy. */
export async function sandboxBetaRecipientAllowed(email:string){
 if(sandboxRecipientAllowed(email))return true;
 if(process.env.DYDD_SANDBOX_EMAIL_ENABLED!=='true')return false;
 if(await betaRecipientAllowed(email))return true;
 const {billingRecipientAllowed}=await import('@/lib/beta/billing-access');
 return billingRecipientAllowed(email);
}
export async function sandboxBetaTransportBlocked(email:string){
 // Synthetic acceptance users never cause a provider request.
 if(/@(?:[^@]+\.)?(?:invalid|example|test)$/i.test(email.trim()))return true;
 return process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT==='sandbox'&&!await sandboxBetaRecipientAllowed(email);
}
export async function sandboxBetaJobTransportBlocked(email:string,createdAt:string){
 if(process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT!=='sandbox')return false;
 const cutoff=Date.parse(process.env.DYDD_SANDBOX_EMAIL_ACTIVATED_AT||'');
 if(!Number.isFinite(cutoff)||!Number.isFinite(Date.parse(createdAt))||Date.parse(createdAt)<cutoff)return true;
 // Never replay pre-invitation backlog when an address becomes eligible.
 if(!sandboxRecipientAllowed(email)){
  const {createSupabaseAdminClient}=await import('@/lib/supabase/admin');
  const found=await createSupabaseAdminClient().from('dydd_s2_beta_invitations').select('created_at').eq('recipient_email',email.trim().toLowerCase()).is('revoked_at',null).maybeSingle();
  if(found.error)return true;
  const rate=await createSupabaseAdminClient().from('dydd_s2_billing_owner_assignments').select('enabled,created_at').eq('recipient_email',email.trim().toLowerCase()).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle();
  if(rate.error)return true;
  const starts=[found.data?.created_at,rate.data?.enabled?rate.data.created_at:null].filter(Boolean).map(v=>Date.parse(v!));
  if(!starts.length||Date.parse(createdAt)<Math.min(...starts))return true;
 }
 return sandboxBetaTransportBlocked(email);
}

export async function sandboxAuthRecipientAllowed(email:string){
 if(await sandboxBetaRecipientAllowed(email))return true;
 if(process.env.DYDD_SANDBOX_EMAIL_ENABLED!=='true')return false;
 return sandbox2HistoricalAuthRecipient(email);
}
export async function sandboxAuthTransportBlocked(email:string){
 if(/@(?:[^@]+\.)?(?:invalid|example|test)$/i.test(email.trim()))return true;
 return process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT==='sandbox'&&!await sandboxAuthRecipientAllowed(email);
}
