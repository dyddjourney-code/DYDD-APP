import type { CourseModule } from "@/lib/courses/course-catalog";
import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { normalizeEmail } from '@/lib/identity/email';
import { newestCourseReports } from '@/lib/trails/course-eligibility';
import { savedAssessmentComplete } from '@/lib/passport/evidence';
import type { AssessmentSnapshotSummary } from '@/lib/assessments/student-context';

/** Read-only exact ownership. Never claim a participant, infer an email alias,
 * or treat owner review / lesson progress as a completed assessment. */
export async function spiritualGiftsCourseState(user: {id:string;email?:string}) {
 const db=createSupabaseAdminClient();
 const email=normalizeEmail(user.email);
 const participants=await db.from('assessment_participants').select('id,user_id,normalized_email')
  .or([`user_id.eq.${user.id}`,...(email?[`and(normalized_email.eq.${JSON.stringify(email)},user_id.is.null)`]:[])].join(','));
 if(participants.error)throw Error('Your saved assessment connection could not be checked. Please retry.');
 const owned=[`user_id.eq.${user.id}`,...(participants.data??[]).map(p=>`and(participant_id.eq.${p.id},user_id.is.null)`)];
 const result=await db.from('assessment_snapshots').select('id,assessment_type,created_at,scores,source,source_submitted_at')
  .eq('assessment_type','spiritual_gifts').or(owned.join(','));
 if(result.error)throw Error('Your saved Spiritual Gifts results could not be checked. Please retry.');
 const all=(result.data??[]) as AssessmentSnapshotSummary[];
 const snapshot=newestCourseReports(all.filter(s=>savedAssessmentComplete(s,all)))[0];
 const top=Array.isArray(snapshot?.scores.topGifts)?snapshot.scores.topGifts:[];
 const summary=snapshot?.scores.summary as Record<string,unknown>|undefined;
 const gifts=top.map(g=>g as Record<string,unknown>).slice(0,5).map(g=>({name:String(g.label??''),score:typeof g.score==='number'?g.score:null,definition:typeof g.definition==='string'?g.definition:'',scriptures:typeof g.scriptures==='string'?g.scriptures:''})).filter(g=>g.name);
 if(!gifts.length && summary)for(let rank=1;rank<=5;rank++){const name=summary[`Top${rank}_Name`];if(typeof name==='string'&&name)gifts.push({name,score:typeof summary[`Top${rank}_Score`]==='number'?summary[`Top${rank}_Score`] as number:null,definition:String(summary[`Top${rank}_Definition`]??''),scriptures:''});}
 return {assessmentRequired:true,assessmentComplete:Boolean(snapshot),assessmentSnapshotId:snapshot?.id??null,assessmentCompletedAt:snapshot?.source_submitted_at??snapshot?.created_at??null,gifts};
}

/** Keep locked teaching out of the server response, not merely behind buttons.
 * Stable lesson IDs/titles remain available for the truthful six-stop checklist. */
export function spiritualGiftsTeachingModules(modules: readonly CourseModule[], complete: boolean): readonly CourseModule[] {
 if(complete)return modules;
 return modules.map((module,index)=>index===0?module:{...module,lessons:module.lessons.map(lesson=>({
  ...lesson,body:[],focus:[],reflectionPrompt:undefined,companionMoment:undefined,image:undefined,
  summary:"Complete your Spiritual Gifts assessment at the Ranger Station to open this lesson.",
 }))});
}
