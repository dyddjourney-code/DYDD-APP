// Synthetic receiving-handler proof only. Never dispatches mail or invents events for genuine provider IDs.
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {createClient} from '@supabase/supabase-js';
const root='/home/openclaw/.openclaw/secrets/',stage=JSON.parse(fs.readFileSync(root+'dydd-sandbox2-email.json')),c=JSON.parse(fs.readFileSync(root+'dydd-online-school-sandbox.json'));const base='https://dydd-online-school-sandbox-2.vercel.app';const db=createClient(c.project_url,c.service_role_key,{auth:{persistSession:false}});const providerId='synthetic-never-sent-'+crypto.randomUUID(),eventId='synthetic-fixture-'+crypto.randomUUID(),ids=[eventId];let messageId;
const must=r=>{if(r.error)throw Error(r.error.message);return r.data;};
async function signed(type,id=eventId,tags={dydd_environment:'sandbox2'},when=Math.floor(Date.now()/1000)){const raw=JSON.stringify({type,created_at:new Date().toISOString(),data:{email_id:providerId,to:stage.allowlist,tags}}),signature=crypto.createHmac('sha256',Buffer.from(stage.webhookSecret.slice(6),'base64')).update(`${id}.${when}.${raw}`).digest('base64');return fetch(base+'/api/webhooks/dydd-email',{method:'POST',headers:{'svix-id':id,'svix-timestamp':String(when),'svix-signature':'v1,'+signature},body:raw});}
try{
 const boundary=[];for(const[path,expected]of [['/api/cron/lifecycle',401],['/api/admin/email',403],['/api/scripture-memory',401]]){const r=await fetch(base+path);assert.equal(r.status,expected,path);boundary.push({path,status:r.status});}
 assert.equal((await fetch(base+'/api/webhooks/dydd-email',{method:'POST',body:'{}'})).status,401);
 assert.equal((await signed('email.delivered',eventId,{dydd_environment:'sandbox2'},Math.floor(Date.now()/1000)-301)).status,401);
 const ignored=await signed('email.delivered',eventId,{dydd_environment:'sandbox'});assert.equal((await ignored.json()).ignored,true);
 const first=await signed('email.delivered');assert.equal(first.status,200);assert.equal((await first.json()).received,true);
 messageId=must(await db.from('dydd_s2_email_messages').insert({idempotency_key:providerId,recipient:stage.allowlist[0],payload_hash:'synthetic-never-dispatched'}).select('id').single()).id;
 assert.equal(must(await db.rpc('dydd_accept_email_message_s2',{message_key:messageId,email_id:providerId})),true);
 assert.equal(must(await db.from('dydd_s2_email_messages').select('status').eq('id',messageId).single()).status,'delivered');
 assert.equal((await (await signed('email.delivered')).json()).duplicate,true);
 const lateId='synthetic-fixture-'+crypto.randomUUID();ids.push(lateId);assert.equal((await signed('email.sent',lateId)).status,200);
 assert.equal(must(await db.from('dydd_s2_email_messages').select('status').eq('id',messageId).single()).status,'delivered');
 const cron=await fetch(base+'/api/cron/lifecycle',{headers:{Authorization:'Bearer '+stage.cronSecret}});const body=await cron.json();assert.equal(cron.status,200);assert.equal(body.runtime.queue,'dydd_s2_lifecycle_jobs');assert.equal(body.accepted,0);assert.equal(body.waypoints.acceptedEmails,0);
 const proof={status:'PASS',boundary,syntheticSignedWebhook:true,actualHostedRawSignatureValidation:true,oldSandboxTagIgnored:true,webhookBeforeAcceptanceReconciled:true,duplicateDedup:true,lateSentCannotReverseDelivery:true,manualCron:{status:cron.status,body},genuineProviderRequests:0,genuineDeliveryClaim:false,fixtureProviderIds:'Explicit synthetic-never-sent namespace only',at:new Date().toISOString()};fs.writeFileSync('outputs/email-lifecycle-20261216/hosted-endpoint-proof.json',JSON.stringify(proof,null,2));console.log(JSON.stringify(proof));
}finally{must(await db.from('dydd_s2_email_events').delete().in('event_id',ids));if(messageId)must(await db.from('dydd_s2_email_messages').delete().eq('id',messageId));}
