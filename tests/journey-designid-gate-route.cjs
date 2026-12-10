const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
const journey='discover-your-divine-design',boundary='identity-assessment-time-designid';
let snapshots=[],writes=0,preview=false,scope=true;
const state={progress:[{course_slug:journey,lesson_slug:'later'}],legacyCourses:[journey],legacyJourney:true,awards:[]};
const mocks={
 '@/lib/trails/anonymous-review':{anonymousCourseReview:async()=>false},
 '@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user:{id:'owned',email:'owned@example.invalid'}}})}})},
 '@/lib/supabase/admin':{createSupabaseAdminClient:()=>({from:()=>({upsert:async()=>{writes++;return {error:null}}})})},
 '@/lib/commerce/sandbox2-owner-access':{sandbox2OwnerRuntime:()=>scope,hasSandbox2OwnerAccess:async()=>false},
 '@/lib/commerce/account-access':{membershipBackedCourse:()=>false},
 '@/lib/passport/state':{readPassportState:async()=>state,syncPassportAwards:async()=>state},
 '@/lib/passport/curriculum':{journeySlug:journey,passportCurriculum:[{slug:journey,lessons:['early',boundary,'later'].map(slug=>({slug}))}],courseCompleted:()=>false,lessonAvailable:()=>true},
 '@/lib/trails/catalog':{trailDefinitions:[]},
 '@/lib/reflections/preview':{previewParams:()=>preview?{review:'fixture'}:null},
 '@/lib/environment':{isSandbox:()=>true},
 '@/lib/passport/preview':{previewProgressRequest:()=>{throw Error('Review must not dispatch writable preview')}},
 '@/lib/assessments/student-context':{getAssessmentSnapshotsForUser:async(id,email)=>{assert.equal(id,'owned');assert.equal(email,'owned@example.invalid');return {all:snapshots}},buildDesignIdContext:()=>({primary:'Architect'})},
};
const route=load('app/api/course-progress/route.ts',mocks);
const post=lessonSlug=>route.POST(new Request('https://school.invalid/api/course-progress',{method:'POST',body:JSON.stringify({courseSlug:journey,action:'complete-lesson',lessonSlug})}));
(async()=>{
 let response=await post('later');assert.equal(response.status,403);assert.equal(writes,0,'Legacy completion and already-completed lesson cannot bypass result');
 response=await post('early');assert.equal(response.status,200);assert.equal(writes,1,'Earlier lessons remain completable');
 response=await route.GET(new Request('https://school.invalid/api/course-progress?courseSlug='+journey));let body=await response.json();assert.equal(body.journeyAssessmentComplete,false);assert.deepEqual(body.completed,['later'],'Historical progress is preserved, never rewritten');
 snapshots=[{id:'real',assessment_type:'designid',created_at:'2026-12-10',scores:{summary:{Primary:'Architect'},scores:{Architect_Pts:28}}}];
 response=await post('later');assert.equal(response.status,200);assert.equal((await response.json()).journeyAssessmentSnapshotId,'real');assert.equal(writes,2);
 preview=true;response=await post('later');assert.equal(response.status,403);assert.equal(writes,2);
 response=await route.GET(new Request('https://school.invalid/api/course-progress?courseSlug='+journey));body=await response.json();assert.equal(body.reviewAllLessons,true);assert.equal(body.completionAllowed,false);assert.equal(body.journeyAssessmentComplete,false,'Demo never adopts a learner result');
 preview=false;scope=false;snapshots=[];response=await post('later');assert.equal(response.status,200,'Other environments unchanged');
 console.log('PASS actual Journey API legacy/completed bypass protection, preserved earlier progress, owned saved evidence, read-only preview, isolated runtime.');
})().catch(e=>{console.error(e);process.exitCode=1});
