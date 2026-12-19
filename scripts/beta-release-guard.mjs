// Read-only guard except two explicitly authorized deployment targets/env keys.
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
const allowed=new Set(['prj_OIFpZrQcv3uqs14PEiBD1lVngXrH','prj_Aw8o5xjiMpVY9NaGvFBsamRIM4Aq']),team='team_uVFR0iaoxW2TA9q58bZhl8XK';
const {token}=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/vercel-token.json'));
async function api(path){const r=await fetch('https://api.vercel.com'+path+(path.includes('?')?'&':'?')+'teamId='+team,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(45000)});assert(r.ok,'Read-only guard '+r.status);return r.json();}
async function pages(path,key){let rows=[],until;do{const p=await api(path+'?limit=100'+(until?'&until='+until:''));rows.push(...p[key]);until=p.pagination?.next;}while(until);return rows;}
const all=await pages('/v9/projects','projects'),projects=all.filter(p=>!allowed.has(p.id)).map(p=>({id:p.id,name:p.name,deployment:p.targets?.production?.id||null})).sort((a,b)=>a.id.localeCompare(b.id));
const aliases=(await pages('/v4/aliases','aliases')).filter(a=>!allowed.has(a.projectId)).map(a=>({alias:a.alias,projectId:a.projectId,id:a.deploymentId||a.deployment?.id})).sort((a,b)=>a.alias.localeCompare(b.alias));
const envs=[];for(const p of all){const response=await api('/v10/projects/'+p.id+'/env');const filtered=response.envs.filter(e=>!allowed.has(p.id)||e.key!=='DYDD_SANDBOX2_BETA_OWNER_KEY').sort((a,b)=>a.id.localeCompare(b.id));envs.push({project:p.id,hash:crypto.createHash('sha256').update(JSON.stringify(filtered.map(({id,key,type,target,value,gitBranch})=>({id,key,type,target,value,gitBranch})))).digest('hex')});}envs.sort((a,b)=>a.project.localeCompare(b.project));
const owner=await api('/v9/projects/prj_Aw8o5xjiMpVY9NaGvFBsamRIM4Aq');assert.equal(owner.ssoProtection?.deploymentType,'all','Owner gate must stay ALL');
const state={projects,aliases,envs,ownerProtection:owner.ssoProtection},root='outputs/beta-readiness-20261219';fs.mkdirSync(root,{recursive:true});const file=root+'/protected-before.json';
if(process.argv[2]==='before'){assert(!fs.existsSync(file));fs.writeFileSync(file,JSON.stringify(state,null,2));}else{assert.deepEqual(state,JSON.parse(fs.readFileSync(file)));fs.writeFileSync(root+'/protected-after.json',JSON.stringify(state,null,2));}
console.log(JSON.stringify({status:'PASS',mode:process.argv[2],protectedProjects:projects.length,protectedAliases:aliases.length,allEnvironmentFingerprints:envs.length,ownerAllGate:true}));
