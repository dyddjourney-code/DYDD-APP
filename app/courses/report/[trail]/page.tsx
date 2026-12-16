import { completedJourneyDesignId, completedJourneyGifts } from "@/lib/journey/designid-gate";
import { notFound,redirect } from 'next/navigation';
import { sandbox2SceneReviewEnabled } from '@/lib/basecamp/scene-review';
import { trailDefinitions } from '@/lib/trails/catalog';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { readOnlyTrailReports,readOnlyFruitSessionReport } from '@/lib/trails/saved-reports';
import { courseAssessmentEligibility } from '@/lib/trails/course-eligibility';
import { storedReportUrl,type StoredReport } from '@/lib/assessments/report-storage';
export const dynamic='force-dynamic';
/** Select only the signed-in learner's real saved report. No preview scores. */
export default async function TrailReport({params,searchParams}:{params:Promise<{trail:string}>;searchParams?:Promise<{from?:string}>}) {
 if(!await sandbox2SceneReviewEnabled())notFound();
 const {trail:id}=await params;const trail=trailDefinitions.find(t=>t.id===id);if(!trail)notFound();
 const db=await createSupabaseServerClient();const {data:{user}}=await db.auth.getUser();
 if(!user || !user.email_confirmed_at)redirect('/login?next='+encodeURIComponent('/courses/report/'+trail.id));
 const saved=await readOnlyTrailReports(user);
 const eligible=await courseAssessmentEligibility(trail.assessmentType,user,saved.all);
 const journey=(await searchParams)?.from==='journey';
 const report=journey&&id==='designid'?completedJourneyDesignId(saved.all):journey&&id==='spiritual-gifts'?completedJourneyGifts(saved.all):eligible.reports[0];
 if(report) {
  const pdf=report.scores.pdfMonkey as {storage?:StoredReport}|undefined;
  const artifact=(report.scores.reportArtifact??pdf?.storage) as StoredReport|undefined;
  if(artifact?.path===`${report.assessment_type}/${report.id}/report.pdf`) {
   const full=await storedReportUrl(artifact);if(full)redirect(full);
  }
  // Existing complete saved HTML for DesignID/PD; explicit genuine quick view
  // with the established full-PDF/download action when no archived PDF exists.
  redirect(trail.id==='designid'||trail.id==='designpd'?`/assessments/report/${encodeURIComponent(report.id)}`:`/api/artifacts/${encodeURIComponent(report.id)}/download?view=snapshot`);
 }

 if(trail.id==='fruitlife-360'&&eligible.ready){const full=await readOnlyFruitSessionReport(user);if(full)redirect(full);}
 return <main className="journey-shell"><section className="journey-active-lesson"><h1>Your {trail.name} report</h1><p>No completed saved report is available for this account yet.</p><a href={'/courses/arrival/'+trail.id}>Return to the Discovery Classroom</a><p><a href={trail.courseHref}>Return to the trail</a></p></section></main>;
}
