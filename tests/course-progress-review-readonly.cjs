// Existing route GET, synthetic identity/report/passport only. No database calls.
const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let owner=true,ready=false,eligibilityReads=0;
const state={progress:[],legacyCourses:[],legacyJourney:false,awards:[]};
const mocks={
 '@/lib/trails/anonymous-review':{anonymousCourseReview:async()=>false},
 '@/lib/commerce/sandbox2-owner-access':{sandbox2OwnerRuntime:()=>true,hasSandbox2OwnerAccess:async()=>owner},
 '@/lib/commerce/account-access':{},'@/lib/spiritual-gifts/course-state':{},
 '@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user:{id:'synthetic-review-owner',email:'review@example.invalid'}}})}})},
 '@/lib/supabase/admin':{createSupabaseAdminClient:()=>{throw Error('No database access allowed')}},
 '@/lib/assessments/student-context':{},'@/lib/designpd/access':{},'@/lib/admin-access':{},
 '@/lib/trails/catalog':{trailDefinitions:[]},
 '@/lib/passport/curriculum':{passportCurriculum:[{slug:'fruitlife-360-formation',lessons:[{slug:'one'}]}],courseCompleted:()=>false},
 '@/lib/passport/state':{readPassportState:async()=>state,syncPassportAwards:async()=>state},
 '@/lib/trails/course-eligibility':{courseAssessmentEligibility:async(type,user,snapshots)=>{assert.equal(type,'fruit_360');assert.equal(user.id,'synthetic-review-owner');assert.deepEqual(snapshots,[]);eligibilityReads++;return {ready,reports:[]}}},
 '@/lib/reflections/preview':{previewParams:()=>null},'@/lib/environment':{isSandbox:()=>true},'@/lib/passport/preview':{}
};
(async()=>{const {GET}=load('app/api/course-progress/route.ts',mocks),request=new Request('https://dydd-online-school-sandbox-2.vercel.app/api/course-progress?courseSlug=fruitlife-360-formation');let d=await(await GET(request)).json();assert.equal(d.reviewAllLessons,true);assert.equal(d.completionAllowed,false);ready=true;d=await(await GET(request)).json();assert.equal(d.completionAllowed,true);owner=false;d=await(await GET(request)).json();assert.equal(d.reviewAllLessons,false);assert(!Object.hasOwn(d,'completionAllowed'),'Ordinary learner completion metadata/policy unchanged');assert.equal(eligibilityReads,2);console.log('PASS synthetic route GET: missing/ready report projected for owner review; ordinary learner unchanged, no DB access.');})().catch(e=>{console.error(e);process.exitCode=1});
