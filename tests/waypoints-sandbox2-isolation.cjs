const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const vm=require('node:vm');
const root=require('node:path').resolve(__dirname,'..');
const source=fs.readFileSync(root+'/lib/lifecycle/waypoints-worker.ts','utf8');
const manifest=JSON.parse(fs.readFileSync(root+'/outputs/email-lifecycle-20261216/waypoints-adapter-extension.json'));
const sql=fs.readFileSync(root+'/outputs/email-lifecycle-20261216/waypoints-extension.sql','utf8');
async function run({confirmed=true,authorized=true,defer=false,blocked=false}={}){
 const writes=[],selections=[],calls=[],sent=[];
 const now=new Date().toISOString();
 const job={id:'job',subscription_id:'sub',release_id:'release',attempts:1,created_at:now,metadata:{email_content:{to:'learner@example.com',subject:'Waypoint',text:'Frozen body'}}};
 const db={from(table){let op='select',payload;const q={select(value){selections.push(value);return q},update(value){op='update';payload=value;return q},upsert(value){op='upsert';payload=value;return q}};
 for(const method of ['eq','gte','lte','in','not','single','maybeSingle'])q[method]=()=>q;
 q.then=(resolve,reject)=>Promise.resolve((()=>{if(op!=='select'){writes.push({table,payload});return {error:null}};if(table==='dydd_lifecycle_settings')return {data:{id:true,paused:false,optional_paused:false,activated_at:'2026-12-01T00:00:00Z'}};
 if(table==='dydd_waypoint_releases')return {data:selections.at(-1).startsWith('id,')?[]:{status:'released',release_at:now,dydd_waypoints:{status:'published',title:'Approved'}}};
 if(table==='dydd_waypoint_subscriptions')return {data:selections.at(-1)==='id'?[]:{id:'sub',email:'learner@example.com',status:'active',user_id:null,confirmed_at:confirmed?'2026-12-01T00:00:00Z':null}};
 if(table==='dydd_email_preferences')return {data:null};
 if(table==='dydd_waypoint_unsubscribe_tokens')return {data:{token:'a'.repeat(64)}};
 throw Error('Unexpected table '+table)})()).then(resolve,reject);return q},async rpc(name,args){calls.push({name,args});if(name==='dydd_claim_waypoint_jobs')return {data:[job]};if(name==='dydd_authorize_waypoint_send')return {data:{authorized,defer,reason:'Live eligibility changed.'}};throw Error(name)}};
 const exports={};const imports={'@/lib/commerce/account-access':{personalMembershipExpired:async()=>false},'@/lib/email/sandbox-policy':{sandboxJobTransportBlocked:()=>blocked},'node:crypto':require('node:crypto'),'next/server':{NextResponse:{json:(data,init)=>({data,...init})}},'@/lib/waypoints/user-context':{getSavedWaypointPrimary:async()=>''},'@/lib/lifecycle/store':{appBase:()=> 'https://beta.example.com',must:r=>r.data},'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},'@/lib/email/resend':{sendResendEmail:async input=>{sent.push(input);return {sent:true}}}};
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:name=>{if(!(name in imports))throw Error(name);return imports[name]},process:{env:{NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox'}},Date});
 const result=await exports.runWaypointsWorker();return {writes,selections,calls,sent,result};
}
test('extension maps every Waypoints state table and RPC without sharing queue writes',()=>{
 assert.equal(Object.keys(manifest.tables).length,8);
 for(const [original,clone] of Object.entries(manifest.tables)){assert.match(clone,/^dydd_s2_/);assert.ok(sql.includes(`create table public.${clone} (like public.${original} including all)`));assert.ok(sql.includes(`revoke all on public.${clone} from public,anon,authenticated`));}
 assert.equal(manifest.rpc.dydd_confirm_waypoint_subscription,'dydd_confirm_waypoint_subscription_s2');
 assert.match(sql,/s\.confirmed_at is not null/);
 assert.match(sql,/r\.release_at>greatest\(now\(\)/);
 for(const table of ['subscriptions','confirmations','delivery_jobs','unsubscribe_tokens','personalization','social_plans'])assert.ok(!sql.includes(`insert into public.dydd_s2_waypoint_${table} select`));
 assert.ok(!/\b(update|insert into|delete from) public\.dydd_waypoint/.test(sql));
});
test('unconfirmed subscribers cannot reach transport',async()=>{const r=await run({confirmed:false});assert.equal(r.sent.length,0);assert.ok(r.writes.some(w=>w.payload.status==='skipped'));});
test('send-time pause defers the isolated job without sending',async()=>{const r=await run({authorized:false,defer:true});assert.equal(r.sent.length,0);assert.ok(r.writes.some(w=>w.payload.status==='error'));});
test('send-time suppression skips without sending',async()=>{const r=await run({authorized:false});assert.equal(r.sent.length,0);assert.ok(r.writes.some(w=>w.payload.status==='skipped'));});
test('sandbox transport remains blocked after live authorization',async()=>{const r=await run({blocked:true});assert.equal(r.sent.length,0);assert.ok(r.writes.some(w=>w.payload.status==='sandbox_ready'));assert.ok(r.selections.includes('status,release_at,dydd_waypoints:dydd_s2_waypoints(*)'));});
test('authorized attempt sends frozen content once with stable delivery key',async()=>{const r=await run();assert.equal(r.sent.length,1);assert.equal(r.sent[0].idempotencyKey,'dydd-waypoint-job');assert.ok(r.writes.some(w=>w.payload.status==='sent'));assert.ok(r.calls.some(c=>c.name==='dydd_authorize_waypoint_send'&&c.args.attempt_number===1));});
