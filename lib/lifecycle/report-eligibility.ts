import 'server-only';
import {createSupabaseAdminClient} from '@/lib/supabase/admin';
import {must} from './store';
/** Report-ready means an attributable persisted artifact, not just a completed form. */
export async function reportEmailEligibility(context:Record<string,any>,email:string){
 if(!context.snapshotId||!['designid','designpd','spiritual_gifts'].includes(context.assessmentType))return {stop:'Report identity is missing; manual reconciliation required.'};
 const db=createSupabaseAdminClient();
 const snapshot=must(await db.from('assessment_snapshots').select('id,user_id,participant_id,assessment_type,scores').eq('id',context.snapshotId).maybeSingle()) as any;
 if(!snapshot||snapshot.assessment_type!==context.assessmentType||!['ready','success'].includes(snapshot.scores?.pdfMonkey?.status))return {stop:'The matching persisted report artifact is not ready.'};
 if(context.reportUrl&&context.reportUrl!==(snapshot.scores.reportAccessUrl||snapshot.scores.pdfMonkey?.reportAccessUrl))return {stop:'Queued report link no longer matches the persisted artifact.'};
 if(context.userId&&snapshot.user_id!==context.userId)return {stop:'Report ownership changed.'};
 const participant=snapshot.participant_id?must(await db.from('assessment_participants').select('normalized_email').eq('id',snapshot.participant_id).maybeSingle()) as any:null;
 if(participant?.normalized_email?.toLowerCase()!==email){
  if(!snapshot.user_id)return {stop:'Report recipient does not own this assessment.'};
  const who=await db.auth.admin.getUserById(snapshot.user_id);if(who.error)throw Error('Report account could not be verified.');
  if(!who.data.user?.email_confirmed_at||who.data.user.email?.toLowerCase()!==email)return {stop:'Report account or recipient changed.'};
 }
 if(context.type==='spiritual_report'){
  if(!context.sessionId)return {stop:'Spiritual Gifts report session is missing.'};
  const session=must(await db.from('spiritual_gifts_sessions').select('result_snapshot_id,participant_email,report_status,session_status').eq('id',context.sessionId).maybeSingle()) as any;
  if(!session||session.result_snapshot_id!==snapshot.id||session.participant_email?.toLowerCase()!==email||!['ready','sent'].includes(session.report_status)||session.session_status!=='completed')return {stop:'Spiritual Gifts report or recipient is no longer eligible.'};
 }
 return {};
}
