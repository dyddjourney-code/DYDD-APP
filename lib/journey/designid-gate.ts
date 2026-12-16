import type { AssessmentSnapshotSummary } from '@/lib/assessments/student-context';
import { savedAssessmentComplete } from '@/lib/passport/evidence';

import { journeyDesignIdGateLesson } from './designid-gate-access';
export { journeyDesignIdAllows } from './designid-gate-access';
const object = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
/** Numeric strings in historical imports count, but absent/blank/boolean scores do not. */
export function finiteSavedDesignIdScore(value: unknown) {
 return (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') && Number.isFinite(Number(value));
}
export function journeyCompletedAt(snapshot: AssessmentSnapshotSummary) {
 return snapshot.source_submitted_at && Number.isFinite(Date.parse(snapshot.source_submitted_at)) ? snapshot.source_submitted_at : snapshot.created_at;
}
const newestCompletedFirst=(a:AssessmentSnapshotSummary,b:AssessmentSnapshotSummary)=>(Date.parse(journeyCompletedAt(b))||0)-(Date.parse(journeyCompletedAt(a))||0) || (Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0) || b.id.localeCompare(a.id);
export function completedJourneyDesignId(snapshots: AssessmentSnapshotSummary[]) {
 return [...snapshots].sort(newestCompletedFirst).find(snapshot => {
  if(snapshot.assessment_type !== 'designid' || !savedAssessmentComplete(snapshot,snapshots))return false;
  const root=object(snapshot.scores);
  return [root,object(root.scores),object(root.summary),object(root.profileLanguage),object(root.reportPayload)]
   .some(section => ['Architect_Pts','Artisan_Pts','Shepherd_Pts','Steward_Pts'].some(key => finiteSavedDesignIdScore(section[key])));
 });
}
export function completedJourneyGifts(snapshots: AssessmentSnapshotSummary[]) {
 return [...snapshots].filter(s => s.assessment_type === 'spiritual_gifts' && savedAssessmentComplete(s,snapshots))
  .sort(newestCompletedFirst)[0];
}
export type JourneyCourseEvidence = {progress: Array<{course_slug:string;lesson_slug:string}>; legacyCourses:string[]; awards:Array<{badge_key:string}>};
/** Owned completed assessment and completed teaching are separate prerequisites. */
export function journeyDesignIdGateState(snapshots: AssessmentSnapshotSummary[], courses?: JourneyCourseEvidence, curriculum: Array<{slug:string;lessons:Array<{slug:string}>}> = []) {
 const saved=completedJourneyDesignId(snapshots), gifts=completedJourneyGifts(snapshots);
 const complete=(slug:string)=>Boolean(courses && (courses.legacyCourses.includes(slug) || courses.awards.some(a=>a.badge_key===slug) || curriculum.find(c=>c.slug===slug)?.lessons.length && curriculum.find(c=>c.slug===slug)?.lessons.every(l=>courses.progress.some(p=>p.course_slug===slug && p.lesson_slug===l.slug))));
 const designCourse=complete('designid-foundations'),giftsCourse=complete('spiritual-gifts-service');
 return {journeyAssessmentRequired:true,journeyAssessmentComplete:Boolean(saved) && designCourse,journeyAssessmentSaved:Boolean(saved),journeyCourseComplete:designCourse,journeyAssessmentLessonSlug:journeyDesignIdGateLesson,
  journeyAssessmentSnapshotId:saved?.id??null,journeyGiftsRequired:true,journeyGiftsComplete:Boolean(gifts) && giftsCourse,journeyGiftsAssessmentSaved:Boolean(gifts),journeyGiftsCourseComplete:giftsCourse,journeyGiftsSnapshotId:gifts?.id??null};
}
