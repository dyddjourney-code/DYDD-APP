import { completedJourneyDesignId } from "@/lib/journey/designid-gate";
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
 const query=await searchParams;const journeyEntry=id==='designid'&&query?.from==='journey';
 const review=journeyEntry&&(await anonymousCourseReview()||isOwnerCoursePreview(query));
 const db=await createSupabaseServerClient();const {data:{user}}=await db.auth.getUser();
 if(!review&&(!user || !user.email_confirmed_at))redirect('/login?next='+encodeURIComponent('/courses/arrival/'+trail.id));
 const snapshots=user?await readOnlyTrailReports(user):{all:[],latest:[]};
 const eligible=await courseAssessmentEligibility(trail.assessmentType,user??{id:"",email:""},snapshots.all);
 if(!journeyEntry&&eligible.ready&&(trail.id!=='designpd'||hasDesignPdCourseAccess(user?.email??'',snapshots.all)))redirect(trail.courseHref);
 return <TrailAssessmentClassroom trail={trail.name} assessmentHref={trail.assessmentHref} courseHref={trail.courseHref} beginAtDesk={!journeyEntry&&query?.desk==='1'} journeyEntry={journeyEntry} hasSavedResult={journeyEntry?Boolean(completedJourneyDesignId(snapshots.all)):eligible.ready}/>;
}
