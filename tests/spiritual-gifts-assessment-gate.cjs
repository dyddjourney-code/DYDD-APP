// Actual server gate and read-only result reader; in-memory fixtures only.
const assert=require('node:assert/strict');const load=require('../scripts/fruitlife-test-load.cjs');
let resultRows=[],participantRows=[],queries=[],writes=0,assessmentComplete=false,completed=[];
const user={id:'exact-owner',email:'learner@example.invalid'};
const db={from(table){const q={select(){return q},eq(k,v){queries.push({table,k,v});return q},or(v){queries.push({table,or:v});return q},upsert(){writes++;return q},then(a,b){return Promise.resolve({data:table==='assessment_participants'?participantRows:resultRows,error:null}).then(a,b)}};return q}};
const mocks={
 '@/lib/trails/anonymous-review':{anonymousCourseReview:async()=>false},
 '@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},
 '@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user}})}})},
 '@/lib/commerce/sandbox2-owner-access':{sandbox2OwnerRuntime:()=>true,hasSandbox2OwnerAccess:async()=>true},
 '@/lib/spiritual-gifts/course-state':{spiritualGiftsCourseState:async()=>({assessmentRequired:true,assessmentComplete})},
 '@/lib/passport/state':{readPassportState:async()=>({progress:completed.map(lesson_slug=>({course_slug:'spiritual-gifts-service',lesson_slug})),awards:[],legacyCourses:[]}),syncPassportAwards:async()=>({progress:[],awards:[],legacyCourses:[]})},
 '@/lib/commerce/account-access':{membershipBackedCourse:()=>false,personalMembershipExpired:async()=>false},
 '@/lib/reflections/preview':{previewParams:()=>({review:'fixture'})},
 '@/lib/environment':{isSandbox:()=>true},
 '@/lib/passport/preview':{previewProgressRequest:()=>{throw Error('Preview must not bypass real assessment gate')}},
 '@/lib/assessments/student-context':{getAssessmentSnapshotsForUser:async()=>({all:[]}),buildDesignIdContext:()=>({})},
 '@/lib/trails/course-eligibility':{newestCourseReports:r=>r.sort((a,b)=>b.created_at.localeCompare(a.created_at)),courseAssessmentEligibility:async()=>({ready:assessmentComplete})},
 '@/lib/admin-access':{isDyddAdminEmail:()=>false},
};
(async()=>{
 // Reader selects only exact-owned or unclaimed exact-email participant rows.
 const reader=load('lib/spiritual-gifts/course-state.ts',mocks);
 const modules=load('lib/courses/spiritual-gifts-service.ts').spiritualGiftsCourse.modules;
 const serialized=reader.spiritualGiftsTeachingModules(modules,false);
 assert.deepEqual(serialized[0],modules[0]);assert(serialized.slice(1).every(m=>m.lessons.every(l=>l.body.length===0&&l.focus.length===0&&!l.reflectionPrompt&&!l.companionMoment)),'Later teaching not serialized before assessment');assert(modules[1].lessons[0].body.length>0,'Original source unchanged');assert.equal(reader.spiritualGiftsTeachingModules(modules,true),modules,'Real result restores complete unchanged curriculum');

 assert.equal((await reader.spiritualGiftsCourseState(user)).assessmentComplete,false);
 participantRows=[{id:'legacy-exact',user_id:null,normalized_email:user.email}];
 resultRows=[{id:'draft',assessment_type:'spiritual_gifts',scores:{status:'draft',topGifts:[{label:'Faith'}]},created_at:'2026-12-07'},{id:'saved',assessment_type:'spiritual_gifts',scores:{topGifts:[{label:'Teaching',score:11}]},created_at:'2026-12-06'}];
 let state=await reader.spiritualGiftsCourseState(user);assert.equal(state.assessmentComplete,true);assert.equal(state.assessmentSnapshotId,'saved');assert.equal(state.gifts[0].name,'Teaching');assert.equal(writes,0);assert(queries.some(q=>q.or?.includes('normalized_email.eq."learner@example.invalid",user_id.is.null')));assert(queries.some(q=>q.or?.includes('and(participant_id.eq.legacy-exact,user_id.is.null)')));
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
 const {CourseCompletionControls}=load('components/course-progress.tsx',mocks);
 const controls=renderToStaticMarkup(React.createElement(CourseCompletionControls,{progress:{state:{assessmentRequired:true,assessmentComplete:false,completed:['welcome-to-spiritual-gifts']},done:()=>true,canComplete:()=>true,canVisit:()=>true,busy:false,error:''},lessonSlug:'welcome-to-spiritual-gifts',nextTitle:'What You See'}));
 assert(controls.includes('Your introduction is saved. Stay at the Ranger Station'));assert(controls.includes('/spiritual-gifts?channel=app&amp;lane=fruitlife'),'Actual completed introduction offers authenticated assessment, not departure');
 const route=load('app/api/course-progress/route.ts',mocks);const post=slug=>route.POST(new Request('https://school.invalid/api/course-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({courseSlug:'spiritual-gifts-service',action:'complete-lesson',lessonSlug:slug})}));
 completed=['welcome-to-spiritual-gifts'];
 let response=await post('what-you-see');assert.equal(response.status,403);assert.equal(writes,0,'No completion write before assessment, even owner-review');
 response=await route.GET(new Request('https://school.invalid/api/course-progress?courseSlug=spiritual-gifts-service'));assert.equal(response.status,200);state=await response.json();assert.equal(state.reviewAllLessons,true);assert.equal(state.assessmentComplete,false);assert.equal(writes,0,'Read-only GET');
 assessmentComplete=true;response=await post('what-you-see');assert.equal(response.status,200);assert.equal(writes,1,'Actual saved assessment unlocks sequential completion');
 completed=[];response=await post('what-you-see');assert.equal(response.status,409,'Assessment never fabricates earlier lesson completion');
 console.log('PASS fresh/draft/completed exact-owned reader, legacy ownership predicates, owner-review prerequisite, read-only GET, server completion gate and sequential progress. No network/data writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
