/** Backend security/functionality verification. Real sandbox Auth + private Storage; isolated QA objects only.
 * No provider sends or email-table writes. Compiles production modules in VM with only Auth/Storage adapters;
 * substitutes a random QA namespace so saved learner work is never touched. */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const ts = require('typescript'); const {createClient} = require('@supabase/supabase-js');
for (const line of fs.readFileSync('.env.local','utf8').split('\n')) {const i=line.indexOf('=');if(i>0)process.env[line.slice(0,i)]=line.slice(i+1).replace(/^"|"$/g,'');}
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL,'https://atemrshtshxoqnuevvqu.supabase.co');
process.env.DYDD_SANDBOX_EMAIL_ENABLED='false'; delete process.env.RESEND_API_KEY; delete process.env.DYDD_RESEND_API_KEY;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const qaPrefix='sandbox2-scripture-memory-v1-qa-'+crypto.randomUUID();const createdUsers=[];const checks=[];let activeAuth; let providerCalls=0;
function compile(path, imports, rewrite=x=>x) {const source=rewrite(fs.readFileSync(path,'utf8'));const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;const module={exports:{}};vm.runInNewContext(code,{exports:module.exports,module,require:name=>name in imports?imports[name]:require(name),Buffer,Response,Request,URL,process,console,structuredClone,Uint32Array,Set,Map,Date},{filename:path});return module.exports;}
const policy=compile('lib/email/sandbox-policy.ts',{});
const backend=compile('lib/scripture/shared-memory-server.ts',{'./design-memory.json':require('../lib/scripture/design-memory.json'),'server-only':{},'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},'@/lib/supabase/server':{createSupabaseServerClient:async()=>activeAuth},'@/lib/email/sandbox-policy':policy,'./shared-memory-mail':{queueMemoryEmail:async()=>{providerCalls++;throw Error('QA prohibits actual lifecycle enqueue');}}},s=>s.replace("const prefix = 'sandbox2-scripture-memory-v1'",`const prefix = '${qaPrefix}'`));
const route=compile('app/api/scripture-memory/route.ts',{'@/lib/scripture/shared-memory-server':backend});
async function account(label,confirmed=true) {const email=`scripture-memory-qa-${crypto.randomUUID()}@example.invalid`,password=crypto.randomBytes(30).toString('hex');const made=await db.auth.admin.createUser({email,password,email_confirm:confirmed,user_metadata:{name:label}});assert.ifError(made.error);createdUsers.push(made.data.user.id);const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});if(confirmed){const signed=await client.auth.signInWithPassword({email,password});assert.ifError(signed.error);}return {id:made.data.user.id,email,name:label,client};}
const base='http://localhost:3158/api/scripture-memory';
async function get(a){activeAuth=a?.client||{auth:{getUser:async()=>({data:{user:null},error:null})}};const r=await route.GET();return {status:r.status,body:await r.json()};}
async function post(a,input,headers={}) {activeAuth=a?.client||{auth:{getUser:async()=>({data:{user:null},error:null})}};const r=await route.POST(new Request(base,{method:'POST',headers:{origin:'http://localhost:3158','content-type':'application/json',...headers},body:JSON.stringify(input)}));return {status:r.status,body:await r.json()};}
function ok(r){assert.equal(r.status,200,JSON.stringify(r));return r.body;}
async function counts(){const out={};for(const table of ['dydd_email_messages','dydd_email_events','dydd_email_suppressions']){const r=await db.from(table).select('*',{count:'exact',head:true});assert.ifError(r.error);out[table]=r.count;}return out;}
(async()=>{let before;try{
 before=await counts();const a=await account('QA owner'), b=await account('QA partner'), outsider=await account('QA outsider');
 assert.equal((await get()).status,401);assert.equal((await post(a,{action:'save_set'},{origin:'https://evil.invalid'})).status,403);assert.equal((await post(a,{action:'save_set'},{origin:''})).status,403);checks.push('Real cookie-equivalent getUser authority; anonymous and CSRF/missing origin blocked');
 // Verified-email enforcement uses the real Auth user shape, not a URL/metadata claim.
 activeAuth={auth:{getUser:async()=>({data:{user:{id:outsider.id,email:outsider.email,email_confirmed_at:null,user_metadata:{verified:true}}},error:null})}};assert.equal((await route.GET()).status,401);checks.push('Unverified identity rejected, including forged user_metadata verified flag');
 const originalProject=process.env.VERCEL_PROJECT_ID;process.env.VERCEL_PROJECT_ID='prj_not_sandbox2';assert.equal((await get(a)).status,503);if(originalProject===undefined)delete process.env.VERCEL_PROJECT_ID;else process.env.VERCEL_PROJECT_ID=originalProject;checks.push('Wrong Vercel project cannot use the shared sandbox database memory namespace');
 assert.equal((await post(a,{action:'save_set',set:{name:'Blank subtopic',revision:0,cards:[{topic:'Love',subtopic:'',text:'Practice words',reference:'Own note',translation:'Own'}]}})).status,400);checks.push('Every custom card requires a main topic and nonempty subtopic inside its named set');
 const card={topic:'Love',subtopic:'God',text:'For God so loved the world',reference:'John 3:16',translation:'KJV'};
 let state=ok(await post(a,{action:'save_set',set:{name:'QA saved set',cards:[card],revision:0}}));const set=state.sets[0],cardId=set.cards[0].id;assert.equal(set.cards.length,1);
 assert.equal(ok(await get(a)).sets[0].id,set.id);assert.equal(ok(await get(b)).sets.length,0);
 assert.equal((await post(b,{action:'save_set',set:{id:set.id,name:'Stolen',cards:[],revision:1}})).status,404);
 assert.equal((await post(a,{action:'save_set',set:{id:set.id,name:'Conflict',cards:[],revision:0}})).status,409);
 assert.equal((await post(a,{action:'create_card',card})).status,400);checks.push('Named sets persist across GET; foreign ownership/stale revisions/orphan card action blocked');
 assert.equal(backend.scoreOrderedRecall("God’s word remains","GODS WORD REMAINS!").percent,100);assert.equal(backend.scoreOrderedRecall("God's word remains","Gods word remains").correct,true);checks.push('Straight/curly apostrophes normalize consistently with the punctuation-ignored promise');
 const day=new Date().toISOString().slice(0,10);
 state=ok(await post(a,{action:'create_challenge',name:'QA challenge',setIds:[set.id],startsAt:day,endsAt:day,members:[{name:b.name,email:b.email}]}));const challengeId=state.result.challengeId;
 assert.equal(ok(await get(outsider)).challenges.length,0);
 assert.equal((await post(outsider,{action:'accept_invite',challengeId})).status,403);
 assert.equal((await post(b,{action:'ordered_recall',challengeId,cardId,answer:card.text,requestId:crypto.randomUUID()})).status,403);
 state=ok(await get(b));assert.equal(state.challenges[0].role,'invited');assert.equal(state.sets.length,0);
 state=ok(await post(b,{action:'accept_invite',challengeId}));assert.equal(state.challenges[0].role,'member');assert.equal(state.challenges[0].members.find(m=>m.userId===b.id).status,'accepted');checks.push('Real second verified account discovers and accepts email-bound invitation; URL/challenge ID alone grants no membership');
 assert.equal((await post(b,{action:'invite_members',challengeId,members:[]})).status,403);
 const attempt={action:'ordered_recall',challengeId,cardId,answer:'world the loved so God For',requestId:crypto.randomUUID()};state=ok(await post(b,attempt));assert(state.result.attempt.percent<100);assert.equal(state.result.attempt.correct,false);
 const exact={...attempt,answer:card.text.toUpperCase()+'!',requestId:crypto.randomUUID()};state=ok(await post(b,exact));assert.equal(state.result.attempt.percent,100);assert.equal(state.result.uniqueCompleted,1);
 const replay=ok(await post(b,exact));assert.equal(replay.result.attempt.id,state.result.attempt.id);assert.equal(replay.challenges[0].attempts.length,2);
 assert.equal((await post(b,{...exact,answer:'different'})).status,409);
 state=ok(await post(b,{...exact,requestId:crypto.randomUUID()}));assert.equal(state.result.uniqueCompleted,1);assert.equal(state.challenges[0].leaderboard.find(row=>row.userId===b.id).completed,1);
 assert.equal(backend.scoreOrderedRecall(card.text,card.text+' extra').correct,false);assert(backend.scoreOrderedRecall(card.text,card.text+' extra').percent<100);checks.push('Server ordered recall rejects reversed/extra words; exact recall scores 100; replay idempotent and completed verse counted once');
 assert.equal((await post(b,{action:'grade_partner',challengeId,cardId,subjectId:b.id,correct:true,requestId:crypto.randomUUID()})).status,403);
 assert.equal((await post(b,{action:'grade_partner',challengeId,cardId,subjectId:outsider.id,correct:true,requestId:crypto.randomUUID()})).status,403);
 state=ok(await post(b,{action:'grade_partner',challengeId,cardId,subjectId:a.id,correct:true,requestId:crypto.randomUUID()}));assert.equal(state.result.attempt.actorId,b.id);assert.equal(state.result.attempt.subjectId,a.id);assert.equal(state.result.attempt.mode,'partner');
 state=ok(await post(a,{action:'grade_partner',challengeId,cardId,subjectId:b.id,correct:false,requestId:crypto.randomUUID()}));assert.equal(state.result.attempt.correct,false);assert.equal(state.challenges[0].leaderboard.find(row=>row.userId===b.id).completed,1);checks.push('Partner correct/incorrect persisted with distinct grader/subject; self and nonmember grading blocked');
 // Canonical DESIGN snapshots support independent topic/verse selection, never client-supplied wording.
 state=ok(await post(a,{action:'create_challenge',name:'QA DESIGN only',setIds:[],cardIds:['design-002'],startsAt:day,endsAt:day,members:[]}));
 const designChallenge=state.challenges.find(c=>c.name==='QA DESIGN only');assert.equal(designChallenge.cards.length,1);assert.equal(designChallenge.cards[0].translation,'NIV');
 state=ok(await post(a,{action:'ordered_recall',challengeId:designChallenge.id,cardId:'design-002',answer:designChallenge.cards[0].text,requestId:crypto.randomUUID()}));assert.equal(state.result.attempt.correct,true);
 assert.equal((await post(a,{action:'create_challenge',name:'No fake DESIGN',setIds:[],cardIds:['design-999'],startsAt:day,endsAt:day,members:[]})).status,400);
 checks.push('Canonical DESIGN-only selected verse snapshot and scoring work; unknown built-in IDs rejected');
 // Removing an accepted member revokes their future authority without erasing history.
 assert.equal((await post(b,{action:'remove_member',challengeId,memberId:state.challenges.find(c=>c.id===challengeId).members.find(m=>m.userId===a.id).id})).status,403);
 let full=ok(await get(a)).challenges.find(c=>c.id===challengeId);const partnerMember=full.members.find(m=>m.userId===b.id);
 ok(await post(a,{action:'remove_member',challengeId,memberId:partnerMember.id}));assert.equal(ok(await get(b)).challenges.some(c=>c.id===challengeId),false);
 assert.equal((await post(b,{action:'accept_invite',challengeId})).status,403);assert.equal((await post(b,{...exact,requestId:crypto.randomUUID()})).status,403);
 full=ok(await get(a)).challenges.find(c=>c.id===challengeId);assert(full.attempts.some(t=>t.subjectId===b.id));assert(!full.leaderboard.some(r=>r.userId===b.id));
 ok(await post(a,{action:'invite_members',challengeId,members:[{name:b.name,email:b.email}]}));ok(await post(b,{action:'accept_invite',challengeId}));
 checks.push('Owner removal preserves historical attempts, revokes membership/acceptance, and explicit re-invite requires acceptance');
 const many=Array.from({length:1101},(_,i)=>({name:'Member '+i,email:`member-${i}@example.invalid`}));state=ok(await post(a,{action:'invite_members',challengeId,members:many}));assert.equal(state.challenges[0].members.length,1103);checks.push('1101 additional named/email members accepted without arbitrary seat/row cap');
 let c=state.challenges[0];const template={...c.templates,inviteSubject:'Hello {{name}}',inviteBody:'Practice {{challenge}} from {{start}} through {{end}} at {{url}}'};state=ok(await post(a,{action:'update_challenge',challengeId,revision:c.revision,name:c.name,startsAt:c.startsAt,endsAt:c.endsAt,templates:template}));c=state.challenges[0];const target=c.members.find(m=>m.status==='invited');state=ok(await post(a,{action:'send_invites',challengeId,memberIds:[target.id],requestId:crypto.randomUUID(),dryRun:true}));assert.equal(state.result.dryRun,true);assert(state.result.messages[0].text.includes('dydd-online-school-sandbox-2.vercel.app'));assert.equal(state.result.sent,false);assert(state.result.messages[0].text.includes('UTC'));
 assert.equal((await post(a,{action:'send_invites',challengeId,memberIds:[target.id],requestId:crypto.randomUUID()})).status,409);checks.push('Editable templates rendered in explicit dry-run; delivery disabled blocks actual sends before provider/email tables');
 // Snapshot is unaffected by subsequent source edits/deletion.
 ok(await post(a,{action:'save_set',set:{id:set.id,name:'Renamed',cards:[],revision:set.revision}}));assert.equal(ok(await get(b)).challenges[0].cards[0].text,card.text);ok(await post(a,{action:'delete_set',setId:set.id,revision:2}));assert.equal(ok(await get(b)).challenges[0].cards.length,1);checks.push('Challenge verse snapshot survives source set edits and deletion, with no orphan account cards');
 const w=backend.emptyMemoryWorkspace();w.challenges.push({...c,startsAt:'2000-01-01T00:00:00.000Z',endsAt:'2000-01-02T23:59:59.999Z'});await assert.rejects(()=>backend.applyMemoryAction(w,{id:a.id,email:a.email,name:a.name},{action:'ordered_recall',challengeId,cardId,answer:card.text,requestId:crypto.randomUUID()}),e=>e.status===409);checks.push('Out-of-timeframe practice rejected server-side');
 const authActor={id:a.id,email:a.email,name:a.name};const results=await Promise.all(Array.from({length:8},(_,i)=>backend.operateSharedMemory(authActor,{action:'save_set',set:{name:'Concurrent '+i,cards:[card],revision:0}}).then(()=>200,e=>e.status)));assert(results.includes(200));assert(results.every(s=>[200,409].includes(s)));assert.equal((await backend.loadSharedMemory(authActor)).sets.length,results.filter(s=>s===200).length);checks.push('Eight concurrent Storage-backed writers serialize or return409; no successful save is lost');
 const anon=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false}});for(const client of [anon,a.client,b.client]){const r=await client.storage.from('assessment-report-pdfs').download(qaPrefix+'/workspace.json');assert(r.error,'Private workspace must not be downloadable directly');}checks.push('Anonymous AND authenticated accounts cannot bypass API by downloading private Storage object');
 // Verify explicit-send durable intents and retry semantics using an injected fake transport only.
 const deliveryWork=backend.emptyMemoryWorkspace();const deliveryActor={id:a.id,email:a.email,name:a.name};
 const templateSet=await backend.applyMemoryAction(deliveryWork,deliveryActor,{action:'save_set',set:{name:'Transport fixture',cards:[card],revision:0}});
 const deliverChallenge=await backend.applyMemoryAction(deliveryWork,deliveryActor,{action:'create_challenge',name:'Transport fixture',setIds:[templateSet.setId],startsAt:day,endsAt:day,members:[{name:b.name,email:b.email}]});
 const dc=deliveryWork.challenges[0], dm=dc.members.find(m=>m.email===b.email);let checkpoints=0,fakeCalls=[];
 const sendBody={action:'send_invites',challengeId:deliverChallenge.challengeId,memberIds:[dm.id],requestId:crypto.randomUUID()};
 process.env.DYDD_SANDBOX_EMAIL_ENABLED='true';process.env.DYDD_RESEND_API_KEY='qa-fake-unused';process.env.DYDD_SANDBOX_EMAIL_ALLOWLIST=b.email;
 const fake=async msg=>{assert(checkpoints>0,'Intent must be durable before transport');fakeCalls.push(msg);return fakeCalls.length===1?{sent:false,skipped:false,message:'Retry'}:{sent:true,skipped:false,id:'qa-fake-provider-id'};};
 await backend.applyMemoryAction(deliveryWork,deliveryActor,sendBody,async()=>{checkpoints++},fake);
 dc.templates.inviteBody='Changed after first attempt';
 await backend.applyMemoryAction(deliveryWork,deliveryActor,sendBody,async()=>{checkpoints++},fake);
 await backend.applyMemoryAction(deliveryWork,deliveryActor,sendBody,async()=>{checkpoints++},fake);
 assert.equal(fakeCalls.length,2);assert.equal(fakeCalls[0].idempotencyKey,fakeCalls[1].idempotencyKey);assert.equal(fakeCalls[0].text,fakeCalls[1].text);
 process.env.DYDD_SANDBOX_EMAIL_ENABLED='false';delete process.env.DYDD_RESEND_API_KEY;delete process.env.DYDD_SANDBOX_EMAIL_ALLOWLIST;
 checks.push('Injected fake transport proves durable immutable send intent, stable provider retry key and no resend after accepted result; no real provider invoked');
 assert.equal(providerCalls,0);assert.deepEqual(await counts(),before);checks.push('Zero provider calls; email intent/event/suppression table counts unchanged');
 const report={status:'PASS',at:new Date().toISOString(),checks,providerCalls,qaPrefix,productionNamespaceTouched:false,emailTablesUnchanged:true};fs.mkdirSync('outputs/memory-shared-20261215',{recursive:true});fs.writeFileSync('outputs/memory-shared-20261215/backend-qa.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{const r=await db.storage.from('assessment-report-pdfs').remove([qaPrefix+'/workspace.json',qaPrefix+'/workspace.lock']);assert.ifError(r.error);for(const userId of createdUsers){const r=await db.auth.admin.deleteUser(userId);assert.ifError(r.error);}console.log('Removed only isolated QA workspace and QA Auth users.');}})().catch(e=>{console.error(e);process.exitCode=1;});
