import { displayDateTime, snapshotHighlights } from "@/lib/assessments/student-context";
import { readPassportState } from "@/lib/passport/state";
import { passportCurriculum, courseCompleted } from "@/lib/passport/curriculum";
import { completedJourneyDesignId, completedJourneyGifts, journeyCompletedAt } from "@/lib/journey/designid-gate";
import { anonymousCourseReview } from "@/lib/trails/anonymous-review";
import { isOwnerCoursePreview } from "@/lib/trails/course-preview";
import { notFound,redirect } from 'next/navigation';
import { sandbox2SceneReviewEnabled } from '@/lib/basecamp/scene-review';
import { trailDefinitions } from '@/lib/trails/catalog';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { readOnlyTrailReports } from '@/lib/trails/saved-reports';
import { courseAssessmentEligibility } from '@/lib/trails/course-eligibility';
import { hasDesignPdCourseAccess } from '@/lib/designpd/access';
import { TrailAssessmentClassroom } from '@/components/trail-assessment-classroom';
export const dynamic='force-dynamic';
/** A presentation-only prelude: ordinary teaching prerequisites remain unchanged. */
export default async function TrailArrival({params,searchParams}:{params:Promise<{trail:string}>;searchParams?:Promise<{desk?:string;from?:string;review?:string;key?:string}>}) {
 if(!await sandbox2SceneReviewEnabled())notFound();
 const {trail:id}=await params;const trail=trailDefinitions.find(t=>t.id===id);if(!trail)notFound();
 const query=await searchParams;const journeyEntry=['designid','spiritual-gifts'].includes(id)&&query?.from==='journey';
 const review=journeyEntry&&(await anonymousCourseReview()||isOwnerCoursePreview(query));
 const db=await createSupabaseServerClient();const {data:{user}}=await db.auth.getUser();
 if(!review&&(!user || !user.email_confirmed_at))redirect('/login?next='+encodeURIComponent('/courses/arrival/'+trail.id+(journeyEntry?'?from=journey':'')));
 const snapshots=user?await readOnlyTrailReports(user):{all:[],latest:[]};
 const eligible=await courseAssessmentEligibility(trail.assessmentType,user??{id:"",email:""},snapshots.all);
 if(!journeyEntry&&eligible.ready&&(trail.id!=='designpd'||hasDesignPdCourseAccess(user?.email??'',snapshots.all)))redirect(trail.courseHref);
 const saved=journeyEntry ? (id==='designid'?completedJourneyDesignId(snapshots.all):completedJourneyGifts(snapshots.all)) : undefined;
 const state=journeyEntry&&user?await readPassportState(user):null;
 const completed=state?.progress.filter(p=>p.course_slug===trail.courseSlug).map(p=>p.lesson_slug)??[];
 const lessons=passportCurriculum.find(c=>c.slug===trail.courseSlug)?.lessons??[];
 const finished=Boolean(state && (state.legacyCourses.includes(trail.courseSlug) || state.awards.some(a=>a.badge_key===trail.courseSlug) || courseCompleted(trail.courseSlug,completed)));
 const resume=lessons.find(l=>!completed.includes(l.slug))?.slug??lessons[0]?.slug;
 const courseHref=journeyEntry?trail.courseHref+'?'+new URLSearchParams({from:'journey',...(resume?{lesson:resume}:{})}):trail.courseHref;
 const assessmentHref=journeyEntry?trail.assessmentHref+(trail.assessmentHref.includes('?')?'&':'?')+'from=journey':trail.assessmentHref;
 return <TrailAssessmentClassroom trail={trail.name} assessmentHref={assessmentHref} courseHref={courseHref} journeyTrail={id} savedDate={saved?displayDateTime(journeyCompletedAt(saved)):undefined} savedHighlights={saved?snapshotHighlights(saved):undefined} courseComplete={finished} beginAtDesk={!journeyEntry&&query?.desk==='1'} journeyEntry={journeyEntry} hasSavedResult={journeyEntry?Boolean(saved):eligible.ready}/>;
}
