const assert=require('node:assert/strict');
const load=require('../scripts/fruitlife-test-load.cjs');
let sandbox=true,actor={id:'bf8d59a6-69f6-4b30-82ad-fa722c3879a4',email:'willoughby.john@gmail.com',email_confirmed_at:'2026-12-04'},checks=0;
const db={auth:{admin:{getUserById:async()=>{checks++;return {data:{user:actor},error:null}}},getUser:async()=>({data:{user:actor}})}};
const env=process.env;env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF='atemrshtshxoqnuevvqu';env.VERCEL_PROJECT_ID='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';delete env.VERCEL_PROJECT_PRODUCTION_URL;
const mocks={'@/lib/environment':{isSandbox:()=>sandbox},'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},'@/lib/supabase/server':{createSupabaseServerClient:async()=>db},'@/lib/trails/course-preview':{isOwnerCoursePreview:()=>false},'@/lib/commerce/test-billing-config':{testBillingEnabled:()=>false},'next/navigation':{redirect:p=>{throw Error('redirect:'+p)}}};
const access=load('lib/commerce/sandbox2-owner-access.ts',mocks);
(async()=>{
const owner=actor.id;assert.equal(await access.hasSandbox2OwnerAccess(owner),true);
assert.equal(await access.hasSandbox2OwnerAccess('other-account'),false);assert.equal(checks,1);
actor={...actor,email:'dyddjourney@gmail.com'};assert.equal(await access.hasSandbox2OwnerAccess(owner),false);
actor={...actor,email:'willoughby.john@gmail.com',email_confirmed_at:null};assert.equal(await access.hasSandbox2OwnerAccess(owner),false);
actor={...actor,email_confirmed_at:'2026-12-04'};
sandbox=false;assert.equal(await access.hasSandbox2OwnerAccess(owner),false);sandbox=true;
env.VERCEL_PROJECT_ID='original-sandbox';assert.equal(await access.hasSandbox2OwnerAccess(owner),false);
env.VERCEL_PROJECT_PRODUCTION_URL='dydd-online-school-sandbox-2.vercel.app';assert.equal(await access.hasSandbox2OwnerAccess(owner),false,'A conflicting project ID defeats the hostname fallback');
delete env.VERCEL_PROJECT_ID;env.VERCEL_PROJECT_PRODUCTION_URL='dydd-online-school-sandbox-2.vercel.app';assert.equal(await access.hasSandbox2OwnerAccess(owner),true);
env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF='production';assert.equal(await access.hasSandbox2OwnerAccess(owner),false);env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF='atemrshtshxoqnuevvqu';
mocks['@/lib/commerce/sandbox2-owner-access']=access;
const courses=load('lib/trails/course-access.ts',mocks);
for(const slug of ['designid-foundations','designpd-alignment','fruitlife-360-formation','spiritual-gifts-service']){
 await courses.requireTrailCourseAssessment({slug,snapshots:[],email:'fake@example.invalid',signedIn:true,preview:false});
 await assert.rejects(courses.requireTrailCourseAssessment({slug,snapshots:[],email:actor.email,signedIn:false,preview:false}),/redirect:\/login/);
}
actor={...actor,id:'ordinary-account',email:'learner@example.invalid'};
 await assert.rejects(courses.requireTrailCourseAssessment({slug:'designid-foundations',snapshots:[],email:'willoughby.john@gmail.com',signedIn:true,preview:false}),/redirect:/);
 console.log('PASS exact confirmed identity + Sandbox2 runtime, production/original-sandbox/foreign-account/unconfirmed denials; four course owner grants and anonymous denials. No network/writes/submissions.');
})().catch(e=>{console.error(e);process.exitCode=1});
