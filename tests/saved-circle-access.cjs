const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let sandbox=true,user=null;
const redirects=[];const mocks={
 'next/server':{NextResponse:class {constructor(body,options){this.body=body;Object.assign(this,options)}static redirect(url,options){return {status:307,url:String(url),...options}}}},
 '@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user}})}})},
 '@/lib/admin-access':{isDyddAdminEmail:e=>e==='owner@example.invalid'},
 '@/lib/environment':{isSandbox:()=>sandbox},
};
const route=load('app/camp-circle/saved/route.ts',mocks);
(async()=>{process.env.DYDD_REVIEW_TOKEN='test-only-review';const req=new Request('https://sandbox.invalid/camp-circle/saved');
sandbox=false;assert.equal((await route.GET(req)).status,404);sandbox=true;
let r=await route.GET(req);assert.equal(new URL(r.url).searchParams.get('next'),'/camp-circle/saved');assert.equal(r.status,307);
for(const value of [{email:'other@example.invalid',email_confirmed_at:'now'},{email:'owner@example.invalid',email_confirmed_at:null}]){user=value;assert.equal((await route.GET(req)).status,403);}
user={email:'owner@example.invalid',email_confirmed_at:'now'};r=await route.GET(req);assert.equal(new URL(r.url).pathname,'/camp-circle/my-circles');assert.equal(new URL(r.url).searchParams.get('review'),'new');assert.equal(r.headers['Cache-Control'],'private, no-store');
delete process.env.DYDD_REVIEW_TOKEN;assert.equal((await route.GET(req)).status,503);
console.log('PASS live denial, anonymous safe signin return, nonowner/unverified denial, verified-owner existing saved scope, no-store, missing config denial');
})().catch(e=>{console.error(e);process.exit(1)});
