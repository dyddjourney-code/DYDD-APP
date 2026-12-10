import type { AssessmentSnapshotSummary } from '@/lib/assessments/student-context';
import { savedAssessmentComplete } from '@/lib/passport/evidence';

import { journeyDesignIdGateLesson } from './designid-gate-access';
export { journeyDesignIdAllows } from './designid-gate-access';
const object = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
/** Numeric strings in historical imports count, but absent/blank/boolean scores do not. */
export function finiteSavedDesignIdScore(value: unknown) {
 return (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') && Number.isFinite(Number(value));
}
export function completedJourneyDesignId(snapshots: AssessmentSnapshotSummary[]) {
 return snapshots.find(snapshot => {
  if(snapshot.assessment_type !== 'designid' || !savedAssessmentComplete(snapshot,snapshots))return false;
  const root=object(snapshot.scores);
  return [root,object(root.scores),object(root.summary),object(root.profileLanguage),object(root.reportPayload)]
   .some(section => ['Architect_Pts','Artisan_Pts','Shepherd_Pts','Steward_Pts'].some(key => finiteSavedDesignIdScore(section[key])));
 });
}
export function journeyDesignIdGateState(snapshots: AssessmentSnapshotSummary[]) {
 const saved=completedJourneyDesignId(snapshots);
 return {journeyAssessmentRequired:true,journeyAssessmentComplete:Boolean(saved),journeyAssessmentLessonSlug:journeyDesignIdGateLesson,
  journeyAssessmentSnapshotId:saved?.id??null};
}
