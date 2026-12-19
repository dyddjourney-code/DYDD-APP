// Defensive verification on owned synthetic rows only. Never queries customer content.
const fs=require('node:fs'),assert=require('node:assert/strict'),{createClient}=require('@supabase/supabase-js');
const cfg=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));assert.equal(cfg.ref,'atemrshtshxoqnuevvqu');
const {fixtures}=JSON.parse(fs.readFileSync('tmp/beta-qa-fixtures.json')),db=createClient(cfg.project_url,cfg.service_role_key,{auth:{persistSession:false}});let participant,snapshot,legacy;
const good=r=>{assert.ifError(r.error);return r.data;};
(async()=>{try{
 participant=good(await db.from('assessment_participants').insert({user_id:fixtures[0].id,normalized_email:fixtures[0].email,display_name:'Synthetic RLS precedence QA'}).select('id').single());
 snapshot=good(await db.from('assessment_snapshots').insert({participant_id:participant.id,user_id:fixtures[1].id,assessment_type:'designid',source:'sandbox2-beta-rls-qa',scores:{synthetic:true}}).select('id').single());
 legacy=good(await db.from('assessment_snapshots').insert({participant_id:participant.id,user_id:null,assessment_type:'designid',source:'sandbox2-beta-rls-qa',scores:{synthetic:true}}).select('id').single());
 const results=[];
 for(let i=0;i<3;i++){
  const client=createClient(cfg.project_url,cfg.anon_key,{auth:{persistSession:false}});good(await client.auth.setSession(fixtures[i].session));
  const explicit=good(await client.from('assessment_snapshots').select('id').eq('id',snapshot.id)),fallback=good(await client.from('assessment_snapshots').select('id').eq('id',legacy.id));
  results.push({syntheticUser:i,explicitOwnerAllowed:explicit.length>0,unownedParticipantFallbackAllowed:fallback.length>0});
 }
 const pass=results[0].explicitOwnerAllowed===false&&results[0].unownedParticipantFallbackAllowed===true&&results[1].explicitOwnerAllowed===true&&results[1].unownedParticipantFallbackAllowed===false&&results[2].explicitOwnerAllowed===false&&results[2].unownedParticipantFallbackAllowed===false;
 fs.writeFileSync('outputs/beta-readiness-20261219/report-rls-'+(pass?'after':'before')+'.json',JSON.stringify({status:pass?'PASS':'FAIL',results,syntheticOnly:true,customerContentRead:false,fixturesCleaned:true},null,2));console.log({status:pass?'PASS':'FAIL',results});
 if(process.argv.includes('--require-pass'))assert(pass,'Explicit-owner precedence is required.');
 }finally{for(const item of[snapshot,legacy])if(item)good(await db.from('assessment_snapshots').delete().eq('id',item.id));if(participant)good(await db.from('assessment_participants').delete().eq('id',participant.id));}})().catch(e=>{console.error(e.message);process.exitCode=1});
