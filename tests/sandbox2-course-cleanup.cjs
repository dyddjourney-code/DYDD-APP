/** Distinct learner and preview fixtures: no database, sessions or email. */
const assert=require('node:assert/strict'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),load=require('../scripts/fruitlife-test-load.cjs');
let user={id:'learner-a',email:'a@example.invalid'},actual={all:[],latest:[]},review=null,reads=[];
const db={createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user}})}})};
const student=load('lib/assessments/student-context.ts',{'@/lib/supabase/admin':{createSupabaseAdminClient:()=>{throw Error('No database access allowed in isolated cleanup fixture')}}});
function Navigator(){return null}
const mocks={
 'next/navigation':{redirect:x=>{throw Error('REDIRECT '+x)},notFound:()=>{throw Error('404')}},
 '@/lib/trails/anonymous-review':{anonymousCourseReview:async()=>false},
 '@/lib/basecamp/scene-review':{sandbox2SceneReviewEnabled:async()=>true},
 '@/lib/commerce/sandbox2-owner-access':{sandbox2OwnerRuntime:()=>true},
 '@/lib/trails/course-access':{requireTrailCourseAssessment:async()=>{}},
 '@/lib/supabase/server':db,
 '@/lib/review/heather':{getHeatherReviewReport:async()=>review,getNewReviewReport:async()=>null,reviewQuery:()=>'',withReviewQuery:x=>x},
 '@/lib/assessments/student-context':{...student,getAssessmentSnapshotsForUser:async(id,email)=>{reads.push({id,email});return actual}},
 '@/components/assessment-course-navigator':{AssessmentCourseNavigator:Navigator},
 '@/components/fruitlife-mini-nav':{FruitLifeMiniNav:()=>null},
 '@/components/reflection-course-shell':{ReflectionCourseShell:()=>null},
};
const page=load('app/courses/[courseSlug]/page.tsx',mocks).default;
function find(node){if(!node||typeof node!=='object')return null;if(node.type===Navigator)return node.props;for(const child of React.Children.toArray(node.props?.children)){const hit=find(child);if(hit)return hit}return null}
const snapshot=(id,points)=>({assessment_type:'designid',id,created_at:'2026-12-01T12:00:00Z',source_submitted_at:null,scores:{summary:{Primary:id==='a'?'Artisan':'Steward',Secondary:'Shepherd',Architect_Pts:points[0],Artisan_Pts:points[1],Shepherd_Pts:points[2],Steward_Pts:points[3],Band_Architect:'Limited',Band_Artisan:'Steady',Band_Shepherd:'Steady',Band_Steward:'Drained'}}});
(async()=>{review={all:[snapshot('sample',[60,60,60,60])],latest:[snapshot('sample',[60,60,60,60])]};
 for(const [id,points]of[['a',[11,34,25,0]],['b',[22,15,43,8]]]){user={id:'learner-'+id,email:id+'@example.invalid'};const saved=snapshot(id,points);actual={all:[saved],latest:[saved]};const props=find(await page({params:Promise.resolve({courseSlug:'designpd-alignment'})}));assert(props);assert.equal(props.designIdSnapshot.connected,true);assert.deepEqual(props.designIdSnapshot.scores.map(r=>r.points),points.map(String));assert.notEqual(props.designIdSnapshot.scores[0].points,'60');assert.equal(reads.at(-1).id,user.id);}
 user=null;actual={all:[],latest:[]};let props=find(await page({params:Promise.resolve({courseSlug:'designpd-alignment'})}));assert.equal(props.designIdSnapshot.connected,false);assert(props.designIdSnapshot.scores.every(r=>r.points===''),'Signed-out preview cannot borrow sample identity');
 user={id:'without-designid',email:'none@example.invalid'};review=null;props=find(await page({params:Promise.resolve({courseSlug:'designpd-alignment'})}));assert.equal(props.designIdSnapshot.connected,false);
 console.log('PASS two distinct authenticated saved DesignID score projections, zero preservation, sample-review exclusion, signed-out preview and missing-report empty state. No learner records or emails.');
})().catch(e=>{console.error(e);process.exitCode=1});
