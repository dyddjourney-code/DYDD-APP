import 'server-only';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {sandbox2OwnerRuntime} from '@/lib/commerce/sandbox2-owner-access';
export const sandbox2BetaOrigin='https://dydd-online-school-sandbox-2.vercel.app';
export const sandbox2BetaSignupLink=sandbox2BetaOrigin+'/login?mode=signup&next=%2Fhq';
export function betaRuntime(){return sandbox2OwnerRuntime() && process.env.NEXT_PUBLIC_SUPABASE_URL==='https://atemrshtshxoqnuevvqu.supabase.co';}
export async function betaRecipientAllowed(email:string){
 if(!betaRuntime()||!email)return false;
 const {data,error}=await createSupabaseAdminClient().from('dydd_s2_beta_invitations').select('id').eq('environment','sandbox2').eq('recipient_email',email.trim().toLowerCase()).is('revoked_at',null).limit(1);
 if(error)throw Error('Beta invitation eligibility is temporarily unavailable.');
 return Boolean(data?.length);
}
/** Trusted Auth state, never editable user_metadata. Bound once; no cross-user transfer. */
export async function hasSandbox2BetaAccess(userId:string){
 if(!betaRuntime()||!userId)return false;
 const db=createSupabaseAdminClient(),identity=await db.auth.admin.getUserById(userId),user=identity.data?.user;
 if(identity.error)throw Error('Your beta identity could not be verified.');
 if(!user?.email_confirmed_at||user.is_anonymous||!user.email)return false;
 const email=user.email.trim().toLowerCase();
 const found=await db.from('dydd_s2_beta_invitations').select('id,redeemed_by').eq('environment','sandbox2').eq('recipient_email',email).is('revoked_at',null).maybeSingle();
 if(found.error)throw Error('Your beta access could not be checked.');
 if(!found.data)return false;
 if(found.data.redeemed_by)return found.data.redeemed_by===userId;
 const saved=await db.from('dydd_s2_beta_invitations').update({redeemed_by:userId,redeemed_at:new Date().toISOString()}).eq('id',found.data.id).eq('recipient_email',email).eq('environment','sandbox2').is('redeemed_by',null).is('revoked_at',null).select('id').maybeSingle();
 if(saved.error)throw Error('Your beta access could not be activated.');
 if(saved.data)return true;
 const concurrent=await db.from('dydd_s2_beta_invitations').select('redeemed_by').eq('id',found.data.id).is('revoked_at',null).maybeSingle();
 if(concurrent.error)throw Error('Your beta access could not be confirmed.');
 return concurrent.data?.redeemed_by===userId;
}
