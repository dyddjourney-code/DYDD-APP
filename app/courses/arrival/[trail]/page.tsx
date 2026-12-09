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
export default async function TrailArrival({params,searchParams}:{params:Promise<{trail:string}>;searchParams?:Promise<{desk?:string}>}) {
 if(!await sandbox2SceneReviewEnabled())notFound();
 const {trail:id}=await params;const trail=trailDefinitions.find(t=>t.id===id);if(!trail)notFound();
 const db=await createSupabaseServerClient();const {data:{user}}=await db.auth.getUser();
 if(!user || !user.email_confirmed_at)redirect('/login?next='+encodeURIComponent('/courses/arrival/'+trail.id));
 const snapshots=await readOnlyTrailReports(user);
 const eligible=await courseAssessmentEligibility(trail.assessmentType,user,snapshots.all);
 if(eligible.ready&&(trail.id!=='designpd'||hasDesignPdCourseAccess(user.email??'',snapshots.all)))redirect(trail.courseHref);
 return <TrailAssessmentClassroom trail={trail.name} assessmentHref={trail.assessmentHref} courseHref={trail.courseHref} beginAtDesk={(await searchParams)?.desk==='1'}/>;
}
