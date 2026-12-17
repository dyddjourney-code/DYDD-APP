import fs from 'node:fs';
import assert from 'node:assert/strict';
const out='outputs/camp-circles-visual-revision-20261217';fs.mkdirSync(out,{recursive:true});
const {token}=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/vercel-token.json'));
const project=JSON.parse(fs.readFileSync('.vercel/project.json'));assert.equal(project.projectId,'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH');
async function get(path){const r=await fetch('https://api.vercel.com'+path+(path.includes('?')?'&':'?')+'teamId='+project.orgId,{headers:{Authorization:'Bearer '+token}});assert(r.ok,'Vercel read '+r.status);return r.json();}
const all=await get('/v9/projects?limit=100');assert(!all.pagination?.next,'Project pagination needs expansion');
const rows=[];for(const p of all.projects.filter(p=>p.id!==project.projectId)){
 const info=await get('/v9/projects/'+p.id);const aliases=await get('/v4/aliases?projectId='+p.id+'&limit=100');assert(!aliases.pagination?.next,'Alias pagination needs expansion');
 rows.push({id:p.id,name:p.name,targets:info.targets,aliases:(aliases.aliases||[]).map(a=>({alias:a.alias,deployment:a.deploymentId||a.deployment?.id,projectId:a.projectId})).sort((a,b)=>a.alias.localeCompare(b.alias))});
}
rows.sort((a,b)=>a.id.localeCompare(b.id));const phase=process.argv[2]||'before';fs.writeFileSync(out+'/protected-'+phase+'.json',JSON.stringify(rows,null,2));if(phase==='after')assert.deepEqual(rows,JSON.parse(fs.readFileSync(out+'/protected-before.json')));console.log('PASS',rows.length,'protected projects',rows.reduce((v,r)=>v+r.aliases.length,0),'aliases',phase);
