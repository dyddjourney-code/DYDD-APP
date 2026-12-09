/** Read-only preservation check: never prints owner row data or credentials. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const dir='/home/openclaw/.openclaw/workspace/outputs/trail-world-20261209';
const cfg=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));assert.equal(cfg.ref,'atemrshtshxoqnuevvqu');
const results=[];
for(const table of ['reflection_rounds','assessment_participants']){
 const r=await fetch(cfg.project_url+'/rest/v1/'+table+'?select=*&user_id=eq.bf8d59a6-69f6-4b30-82ad-fa722c3879a4',{headers:{apikey:cfg.service_role_key,Authorization:'Bearer '+cfg.service_role_key}});assert(r.ok,table+' read status '+r.status);
 const data=await r.json();const actual={count:data.length,sha256:crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex'),latestUpdate:data.map(x=>x.updated_at).filter(Boolean).sort().at(-1)};
 const before=JSON.parse(fs.readFileSync(dir+'/'+table+'-baseline-hash.json'));assert.deepEqual(actual,before,table+' changed');results.push({table,...actual,unchanged:true});
}
fs.writeFileSync(dir+'/observational-records-after.json',JSON.stringify({capturedAt:new Date().toISOString(),results,status:'PASS'},null,2));console.log('PASS observational reflection round / participant hashes unchanged; no records written.');
