const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let ready=false,host=true,user={id:'learner',email:'learner@example.com',email_confirmed_at:'2026-01-01T00:00:00Z'},type='designid';
const reports=[{id:'00000000-0000-0000-0000-000000000001',assessment_type:'designid',scores:{}}];
const mocks={
 'next/navigation':{redirect:href=>{throw Error('REDIRECT:'+href)},notFound:()=>{throw Error('NOTFOUND')}},
 '@/lib/basecamp/scene-review':{sandbox2SceneReviewEnabled:async()=>host},
 '@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user}})}})},
 '@/lib/trails/saved-reports':{readOnlyTrailReports:async()=>({all:reports}),readOnlyFruitSessionReport:async()=>null},
 '@/lib/assessments/report-storage':{storedReportUrl:async()=>null},
 '@/lib/trails/course-eligibility':{courseAssessmentEligibility:async()=>({ready,reports:ready?reports:[]})},
 '@/lib/designpd/access':{hasDesignPdCourseAccess:()=>ready},
 '@/lib/fruitlife360/dashboard':{getFruitLifeDashboardSessions:async()=>[],fruitLifeReportArtifact:()=>null,fruitLifeReportHref:()=>''},
 '@/components/trail-assessment-classroom':{TrailAssessmentClassroom:()=>null},
};
const arrival=load('app/courses/arrival/[trail]/page.tsx',mocks).default;
const report=load('app/courses/report/[trail]/page.tsx',mocks).default;
(async()=>{
 for(const id of ['designid','designpd','spiritual-gifts','fruitlife-360']) {
  ready=false;const view=await arrival({params:Promise.resolve({trail:id})});assert(view,'Uncompleted learner receives classroom, not teaching');
  ready=true;await assert.rejects(()=>arrival({params:Promise.resolve({trail:id})}),/REDIRECT:\/courses\//);
 }
 ready=true;await assert.rejects(()=>report({params:Promise.resolve({trail:'designid'})}),/REDIRECT:\/assessments\/report\/00000000/);
 await assert.rejects(()=>report({params:Promise.resolve({trail:'designpd'})}),/REDIRECT:\/assessments\/report\/00000000/);
 ready=false;assert(await report({params:Promise.resolve({trail:'spiritual-gifts'})}),'No invented report or false completion');
 host=false;await assert.rejects(()=>arrival({params:Promise.resolve({trail:'designid'})}),/NOTFOUND/);await assert.rejects(()=>report({params:Promise.resolve({trail:'designid'})}),/NOTFOUND/);
 host=true;user=null;await assert.rejects(()=>arrival({params:Promise.resolve({trail:'designid'})}),/REDIRECT:\/login\?next=/);
 console.log('PASS Sandbox2 classroom prerequisite presentation, all4 completed bypasses, genuine owned report resolution, missing report state, host/login isolation. No network/writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
