// The artwork-review exception must not become an account/API auth exception.
const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let user=null;
const jar=()=>({getAll:()=>[],set:()=>{}});
const response=(kind,url)=>({kind,url:url?.toString(),cookies:jar(),headers:new Headers()});
const {middleware}=load('middleware.ts',{'next/server':{NextResponse:{next:()=>response('next'),redirect:u=>response('redirect',u)}},'@supabase/ssr':{createServerClient:()=>({auth:{getUser:async()=>({data:{user}})}})},'./lib/supabase/config':{getSupabaseConfig:()=>({url:'https://fixture.invalid',anonKey:'fixture'})}});
function request(host,path){const u=new URL('https://'+host+path);u.clone=()=>new URL(u);return{method:'GET',url:u.toString(),nextUrl:u,cookies:jar()}}
(async()=>{
 process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='sandbox';process.env.VERCEL='1';process.env.VERCEL_PROJECT_ID='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';
 const host='dydd-online-school-sandbox-2.vercel.app';
 assert.equal((await middleware(request(host,'/camp-circle'))).kind,'next');
 for(const p of ['/profile','/field-kit','/camp-circle/invitation','/camp-circle/private','/camp-circle/my-circles','/command-center/fireside','/courses/designid-foundations'])assert.equal((await middleware(request(host,p))).kind,'redirect',p);
 for(const other of ['dydd-online-school-sandbox.vercel.app','app.discoverdivine.design','dydd-private-owner-console.vercel.app'])assert.equal((await middleware(request(other,'/camp-circle'))).kind,'redirect',other);
 process.env.VERCEL_PROJECT_ID='other';assert.equal((await middleware(request(host,'/camp-circle'))).kind,'redirect');
 process.env.VERCEL_PROJECT_ID='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='production';assert.equal((await middleware(request(host,'/camp-circle'))).kind,'redirect');
 user={id:'real-provider-user'};assert.equal((await middleware(request(host,'/camp-circle'))).kind,'next');
 console.log('PASS anonymous Sandbox2 /camp-circle only; other hosts/projects/production and learner destinations remain protected; authenticated route unchanged');
})().catch(e=>{console.error(e);process.exitCode=1});
