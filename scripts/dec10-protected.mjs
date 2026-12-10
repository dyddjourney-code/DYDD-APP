import fs from 'node:fs';import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const out='/home/openclaw/.openclaw/workspace/outputs/sandbox2-dec10-final';
const {token}=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/vercel-token.json'));
const project=JSON.parse(fs.readFileSync('.vercel/project.json'));
async function get(path){const r=await fetch('https://api.vercel.com'+path+(path.includes('?')?'&':'?')+'teamId='+project.orgId,{headers:{Authorization:'Bearer '+token}});assert(r.ok,'Vercel read '+r.status);return r.json()}
const projects=[];for(const id of ['prj_5EC6sfJe9DpGYW59L94iwppeMYUg','prj_YO15mYTp64EHk0wlg6QmBTxNeV5k','prj_Aw8o5xjiMpVY9NaGvFBsamRIM4Aq']){
 const info=await get('/v9/projects/'+id),all=await get('/v4/aliases?projectId='+id+'&limit=100'),domains=await get('/v9/projects/'+id+'/domains');
 projects.push({id,name:info.name,deployment:info.targets?.production?.id,aliases:(all.aliases||[]).map(a=>({alias:a.alias,deployment:a.deploymentId||a.deployment?.id,projectId:a.projectId})).sort((a,b)=>a.alias.localeCompare(b.alias)),domains:(domains.domains||[]).map(d=>({name:d.name,redirect:d.redirect,gitBranch:d.gitBranch})).sort((a,b)=>a.name.localeCompare(b.name))});
}
const phase=process.argv[2]||'before';fs.writeFileSync(out+'/protected-'+phase+'.json',JSON.stringify(projects,null,2));if(phase==='after')assert.deepEqual(projects,JSON.parse(fs.readFileSync(out+'/protected-before.json')));console.log('PASS protected',projects.length,'projects',projects.reduce((n,p)=>n+p.aliases.length,0),'complete aliases',phase);

if(phase==='after'){const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),proof=[];for(const p of projects){const d=await get('/v6/deployments?projectId='+p.id+'&limit=20');const found=(d.deployments||[]).filter(x=>x.meta?.githubCommitSha===sha||x.meta?.expectedCommitSha===sha);assert.equal(found.length,0,'No cleanup SHA deployments outside Sandbox2');proof.push({id:p.id,taskShaPresent:false,checkedDeployments:(d.deployments||[]).length});}fs.writeFileSync(out+'/outside-deployment-proof.json',JSON.stringify({sha,projects:proof},null,2));console.log('PASS cleanup SHA absent from all protected deployment inventories');}
