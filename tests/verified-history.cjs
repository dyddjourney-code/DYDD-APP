const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),ts=require('typescript');
const source=fs.readFileSync('lib/assessments/verified-history.ts','utf8');
async function run(overrides={}){
 const calls=[],u={id:'target',email:'person@example.com',email_confirmed_at:'2026-01-01',...overrides.user};
 const participant={id:'participant',user_id:'source',normalized_email:'person@example.com'};
 function chain(result){const q={};for(const key of ['select','eq','is','order','or'])q[key]=(...args)=>{calls.push([key,...args]);return q};q.maybeSingle=async()=>result;q.range=async()=>result;return q;}
 const dst={auth:{admin:{getUserById:async()=>({data:{user:u}})}},from:()=>chain({data:overrides.grant===false?null:{id:'grant'}}),rpc:async(name,args)=>{calls.push(['rpc',name,args]);return {data:1}}};
 const src={auth:{admin:{getUserById:async()=>({data:{user:{email:overrides.sourceEmail||u.email,email_confirmed_at:overrides.sourceUnconfirmed?null:'date'}}})}},from:t=>{calls.push(['source',t]);return chain({data:t==='assessment_participants'?participant:[{id:'report',participant_id:'participant',user_id:overrides.foreign?'stranger':'source',scores:{a:1}}]})}};
 const exports={};const context={exports,process:{env:overrides.noKey?{}:{DYDD_HISTORY_SOURCE_SERVICE_ROLE_KEY:'server-secret'}},require:n=>n==='server-only'?{}:n==='react'?{cache:f=>f}:n==='@supabase/supabase-js'?{createClient:()=>src}:n.includes('supabase/admin')?{createSupabaseAdminClient:()=>dst}:{betaRuntime:()=>overrides.runtime!==false}};
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,context);
 let failed=false;try{await exports.importVerifiedHistory('target')}catch{failed=true}return {calls,failed};
}
(async()=>{
 for(const bad of [{runtime:false},{noKey:true},{grant:false},{user:{email_confirmed_at:null}},{user:{is_anonymous:true}},{sourceEmail:'other@example.com'},{sourceUnconfirmed:true}]){
  const r=await run(bad);assert(!r.calls.some(c=>c[0]==='rpc'));if(bad.grant===false||bad.user)assert(!r.calls.some(c=>c[0]==='source'));
 }
 const denied=await run({foreign:true});assert(denied.failed);assert(!denied.calls.some(c=>c[0]==='rpc'));
 const good=await run();assert(!good.failed);const rpc=good.calls.find(c=>c[0]==='rpc');assert.equal(rpc[2].verified_email,'person@example.com');assert(good.calls.some(c=>c[0]==='eq'&&c[1]==='normalized_email'&&c[2]==='person@example.com'));
 console.log('PASS: runtime/key, confirmed nonanonymous identity, recipient-bound grant, verified source ownership, foreign report rejection, exact-email import.');
})().catch(e=>{console.error(e);process.exitCode=1});
