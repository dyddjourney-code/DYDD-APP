import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
const cfg=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json','utf8'));
assert.equal(cfg.ref,'atemrshtshxoqnuevvqu');
const options={auth:{persistSession:false,autoRefreshToken:false}},s2=createClient(cfg.project_url,cfg.service_role_key,{...options,global:{headers:{'x-dydd-app':'sandbox2','x-dydd-billing-project':'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'}}}),legacy=createClient(cfg.project_url,cfg.service_role_key,options),anon=createClient(cfg.project_url,cfg.anon_key,options),owner='bf8d59a6-69f6-4b30-82ad-fa722c3879a4';
const active=await s2.rpc('dydd_circle_billing_state',{p_owner:owner,p_circle:null,p_format:'Class'});assert.ifError(active.error);assert.equal(active.data.phase,'active');assert.equal(active.data.canCreate,true);assert.equal(active.data.personalActive,true);
const plain=await legacy.rpc('dydd_circle_billing_state',{p_owner:owner,p_circle:null,p_format:'Class'}),original=await legacy.rpc('dydd_s2_legacy_circle_billing_state',{p_owner:owner,p_circle:null,p_format:'Class'});assert.ifError(plain.error);assert.ifError(original.error);assert.deepEqual(plain.data,original.data);
const privateDenied=await anon.rpc('dydd_s2_billing_full_free',{who:owner});assert(privateDenied.error);
const tableDenied=await anon.from('dydd_s2_billing_owner_assignments').select('id').limit(1);assert(tableDenied.error);
const forged=createClient(cfg.project_url,cfg.anon_key,{...options,global:{headers:{'x-dydd-app':'sandbox2','x-dydd-billing-project':'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'}}});assert((await forged.rpc('dydd_circle_billing_state',{p_owner:owner,p_circle:null,p_format:'Class'})).error);
const proof={at:new Date().toISOString(),status:'PASS',checks:['actual REST service-role x-dydd-app activates S2 full-free Circle access','same service-role without namespace exactly matches retained legacy helper','anonymous cannot execute S2 free-grant predicate','anonymous cannot read owner rate assignments','forged anonymous x-dydd-app does not authorize shared helper'],writes:0,emails:0};
fs.writeFileSync('outputs/beta-billing-implementation-20261219/rest-proof.json',JSON.stringify(proof,null,2));console.log(JSON.stringify(proof,null,2));
const management=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/supabase-project.json','utf8'));
const response=await fetch(`https://api.supabase.com/v1/projects/${cfg.ref}/advisors/security`,{headers:{Authorization:`Bearer ${management.management_access_token}`}});let body;try{body=await response.json();}catch{body={};}
const all=Array.isArray(body)?body:body.lints||body.data||[];const relevant=Array.isArray(all)?all.filter(x=>/dydd_s2_billing|dydd_s2_circle|dydd_s2_legacy/.test(JSON.stringify(x))).map(x=>({name:x.name,level:x.level,title:x.title})):[];
const audit={at:new Date().toISOString(),status:response.status,relevant,existingFindingsCount:Array.isArray(all)?all.length:null};fs.writeFileSync('outputs/beta-billing-implementation-20261219/security-advisor.json',JSON.stringify(audit,null,2));console.log(JSON.stringify(audit,null,2));assert(response.ok,'Advisor endpoint unavailable');assert.equal(relevant.filter(x=>x.level==='ERROR').length,0);
