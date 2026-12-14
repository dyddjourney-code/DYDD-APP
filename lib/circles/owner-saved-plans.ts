import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { ownerWorkspaceActor, OwnerCircleError, saveOwnerCirclePlan } from './owner-workspace';
async function authorize(userId:string){const actor=await ownerWorkspaceActor();if(!actor||actor.userId!==userId)throw new OwnerCircleError('Verified Sandbox2 owner access required.',403);}
/** Read only the established John's teaching scopes; never move or rewrite a source row. */
function sources(){return createSupabaseAdminClient().from('journey_circle_plans').select('id,status,plan,revision,updated_at').is('user_id',null).in('preview_scope',['new','owner']);}
export async function savedOwnerTeachingPlans(userId:string){await authorize(userId);const r=await sources().order('updated_at',{ascending:false}).limit(200);if(r.error)throw new OwnerCircleError('Earlier teaching plans could not be checked. Please retry.',503);return(r.data||[]).map(c=>({id:c.id,name:c.plan?.name||'Saved teaching Circle',status:c.status}));}
export async function copyOwnerTeachingPlan(userId:string,sourceId:unknown,id:unknown){
 await authorize(userId);if(typeof sourceId!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(sourceId)||typeof id!=='string'||id===sourceId)throw new OwnerCircleError('Choose a saved teaching plan.');
 const r=await sources().eq('id',sourceId).maybeSingle();if(r.error)throw new OwnerCircleError('Your earlier teaching plan could not be checked.',503);if(!r.data)throw new OwnerCircleError('Saved teaching plan not available.',404);
 // New isolated ID and no memberships, consents, invitations, billing, or messages copied.
 return saveOwnerCirclePlan(userId,{id,revision:0,status:r.data.status==='active'?'active':'draft',plan:r.data.plan});
}
