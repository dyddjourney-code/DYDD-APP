/** Isolated real-policy checks: no database/network or learner writes. */
import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire}from'node:module';const require=createRequire(import.meta.url),ts=require('typescript');
let host='dydd-online-school-sandbox-2.vercel.app',auth={data:{user:null},error:{name:'AuthSessionMissingError'}};const cache=new Map();let actorCalls=0;
function load(file){if(cache.has(file))return cache.get(file);const module={exports:{}};const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const req=n=>{if(n==='server-only')return {};if(n==='react')return {cache:f=>f};if(n==='next/headers')return {headers:async()=>new Headers({host})};if(n==='@/lib/supabase/server')return {createSupabaseServerClient:async()=>({auth:{getUser:async()=>{actorCalls++;return auth}}})};if(n.startsWith('@/'))return load(n.slice(2)+'.ts');if(n==='./anonymous-review-host')return load('lib/trails/anonymous-review-host.ts');throw Error('Unexpected dependency '+n)};new Function('require','module','exports',source)(req,module,module.exports);cache.set(file,module.exports);return module.exports;}
const {isAnonymousCourseReviewHost:allowed,isAnonymousCourseReviewPath:pathAllowed}=load('lib/trails/anonymous-review-host.ts');
const env={NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox',NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF:'atemrshtshxoqnuevvqu',VERCEL_PROJECT_ID:'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH',VERCEL:'1'};let checks=0;
assert(allowed(host,env));checks++;
for(const other of ['dydd-online-school.vercel.app','dydd-online-school-sandbox.vercel.app','dydd-private-owner-console.vercel.app','attacker.invalid','localhost:3158']){assert(!allowed(other,env));checks++}
for(const field of Object.keys(env).filter(k=>k!=='VERCEL'))for(const value of ['', 'wrong']){assert(!allowed(host,{...env,[field]:value}));checks++}
for(const path of ['/journey','/courses/designid-foundations','/courses/designpd-alignment','/courses/spiritual-gifts-service','/courses/fruitlife-360-formation','/courses/discover-your-divine-design']){assert(pathAllowed(path));checks++}
for(const path of ['/profile','/field-kit','/designid','/api/course-progress','/courses/report/designid','/command-center','/learn/private','/courses/unknown']){assert(!pathAllowed(path));checks++}
const old={};for(const [k,v]of Object.entries(env)){old[k]=process.env[k];process.env[k]=v}
const {anonymousCourseReview}=load('lib/trails/anonymous-review.ts');assert(await anonymousCourseReview());checks++;
auth={data:{user:{id:'real-user'}},error:null};assert(!await anonymousCourseReview());checks++;
auth={data:{user:null},error:{name:'AuthApiError'}};assert(!await anonymousCourseReview());checks++;
auth={data:{user:null},error:null};assert(await anonymousCourseReview());checks++;
host='dydd-online-school.vercel.app';const prior=actorCalls;assert(!await anonymousCourseReview());assert.equal(actorCalls,prior);checks++;
for(const [k,v]of Object.entries(old))if(v===undefined)delete process.env[k];else process.env[k]=v;
console.log(JSON.stringify({status:'PASS',checks,authenticatedBehavior:'review disabled for real authenticated user',failClosed:'wrong project, database, environment, host, authentication errors'}));
