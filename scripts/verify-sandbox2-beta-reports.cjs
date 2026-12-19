const fs=require('node:fs'),assert=require('node:assert/strict'),{createClient}=require('@supabase/supabase-js'),load=require('./fruitlife-test-load.cjs');
const cfg=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));assert.equal(cfg.ref,'atemrshtshxoqnuevvqu');
const {fixtures}=JSON.parse(fs.readFileSync('tmp/beta-qa-fixtures.json')),db=createClient(cfg.project_url,cfg.service_role_key,{auth:{persistSession:false}}),participants=[],snapshots=[],checks=[];
const check=(name,value)=>{assert(value,name);checks.push(name)},good=r=>{assert.ifError(r.error);return r.data;};
const {getAssessmentSnapshotsForUser,findOrAttachParticipant}=load('lib/assessments/student-context.ts',{'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db}});
(async()=>{try{
 const legacy=good(await db.from('assessment_participants').insert({normalized_email:fixtures[0].email,display_name:'Synthetic unowned legacy'}).select('id').single());participants.push(legacy.id);
 const foreign=good(await db.from('assessment_participants').insert({normalized_email:fixtures[1].email,user_id:fixtures[2].id,display_name:'Synthetic explicit foreign owner'}).select('id').single());participants.push(foreign.id);
 for(const [p,user_id]of [[legacy,null],[foreign,fixtures[2].id]]){const row=good(await db.from('assessment_snapshots').insert({participant_id:p.id,user_id,assessment_type:'designid',source:'sandbox2-beta-qa',scores:{summary:{Primary:'Architect'},privateSyntheticSentinel:p.id}}).select('id').single());snapshots.push(row.id);}
 const attached=await getAssessmentSnapshotsForUser(fixtures[0].id,fixtures[0].email);check('verified exact-email legacy attachment',attached.all.some(s=>s.id===snapshots[0]));
 check('explicit foreign owner not claimed',await findOrAttachParticipant(fixtures[1].id,fixtures[1].email)===null);
 const other=await getAssessmentSnapshotsForUser(fixtures[1].id,fixtures[1].email);check('matching email cannot read explicitly foreign-owned report',!other.all.some(s=>snapshots.includes(s.id)));
 const original=good(await db.from('assessment_participants').select('user_id').eq('id',foreign.id).single());check('explicit ownership preserved',original.user_id===fixtures[2].id);
 for(let i=0;i<2;i++){const client=createClient(cfg.project_url,cfg.anon_key,{auth:{persistSession:false}});good(await client.auth.setSession(fixtures[i].session));const read=good(await client.from('assessment_snapshots').select('id').eq('id',snapshots[1]));check('other-user report direct RLS denial '+i,read.length===0);}
 fs.writeFileSync('outputs/beta-readiness-20261219/report-ownership.json',JSON.stringify({status:'PASS',checks,providerSends:0},null,2));console.log({status:'PASS',checks});
 }finally{for(const id of snapshots)good(await db.from('assessment_snapshots').delete().eq('id',id));for(const id of participants)good(await db.from('assessment_participants').delete().eq('id',id));}})().catch(e=>{console.error(e.message);process.exitCode=1});
