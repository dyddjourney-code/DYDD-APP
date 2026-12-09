import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { fruitCourseSessionComplete } from '@/lib/trails/course-eligibility';
import { storedReportUrl, type StoredReport } from '@/lib/assessments/report-storage';
import { normalizeEmail } from '@/lib/identity/email';
import type { AssessmentSnapshotSummary } from '@/lib/assessments/student-context';
/** Observational lookup for authenticated classroom/report GETs. Never claims a participant. */
export async function readOnlyTrailReports(user:{id:string;email?:string|null}) {
 const db=createSupabaseAdminClient();const email=normalizeEmail(user.email);
 const participants=await db.from('assessment_participants').select('id').or(email?`user_id.eq.${user.id},and(normalized_email.eq.${JSON.stringify(email)},user_id.is.null)`:`user_id.eq.${user.id}`);
 if(participants.error)throw Error('Your report identity could not be checked. Please try again.');
 const ids=(participants.data??[]).map(row=>row.id);
 const ownership=[`user_id.eq.${user.id}`,...ids.map(id=>`and(participant_id.eq.${id},user_id.is.null)`)];
 const result=await db.from('assessment_snapshots').select('id,assessment_type,created_at,scores,source,source_submitted_at').or(ownership.join(',')).order('source_submitted_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false});
 if(result.error)throw Error('Your saved reports could not be loaded. Please try again.');
 return {all:(result.data??[]) as AssessmentSnapshotSummary[]};
}

/** Session-only legacy reports: exact owned identity, ready artifact, no provider refresh/recovery. */
export async function readOnlyFruitSessionReport(user:{id:string;email?:string|null}) {
 const db=createSupabaseAdminClient();const email=normalizeEmail(user.email);
 const participants=await db.from('assessment_participants').select('id').or(email?`user_id.eq.${user.id},and(normalized_email.eq.${JSON.stringify(email)},user_id.is.null)`:`user_id.eq.${user.id}`);
 if(participants.error)throw Error('Your report identity could not be checked. Please try again.');
 const ownership=[`created_by_user_id.eq.${user.id}`,...(participants.data??[]).map(row=>`and(participant_id.eq.${row.id},created_by_user_id.is.null)`)];
 const result=await db.from('fruitlife_360_sessions').select('id,report_snapshot_id,self_completed_at,observer_goal,observer_completed_count,report_mode,report_status,artifacts:fruitlife_360_report_artifacts(artifact_type,artifact_status,metadata,external_url)').or(ownership.join(',')).order('created_at',{ascending:false});
 if(result.error)throw Error('Your saved report could not be loaded. Please try again.');
 for(const session of result.data??[]) {
  if(!fruitCourseSessionComplete(session))continue;
  for(const artifact of session.artifacts??[]) {
   if(artifact.artifact_type!=='pdf'||artifact.artifact_status!=='ready')continue;
   const storage=(artifact.metadata as {storage?:StoredReport}|null)?.storage;
   if(storage?.path===`fruit_360/${session.report_snapshot_id??session.id}/report.pdf`){const url=await storedReportUrl(storage);if(url)return url;}
   if(typeof artifact.external_url==='string'&&artifact.external_url.startsWith('https://'))return artifact.external_url;
  }
 }
 return null;
}
