// Read-only release guard: snapshot all non-Sandbox2 production targets and aliases.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const sandbox='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';
const project=JSON.parse(fs.readFileSync('.vercel/project.json'));
assert.equal(project.projectId,sandbox);
const {token}=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/vercel-token.json'));
async function api(path){const response=await fetch('https://api.vercel.com'+path+(path.includes('?')?'&':'?')+'teamId='+project.orgId,{headers:{Authorization:'Bearer '+token}});if(!response.ok)throw Error('Read-only Vercel guard HTTP '+response.status);return response.json();}
async function pages(path,key){const rows=[];let until;do{const page=await api(path+'?limit=100'+(until?'&until='+until:''));rows.push(...page[key]);until=page.pagination?.next;}while(until);return rows;}
const projects=(await pages('/v9/projects','projects')).filter(p=>p.id!==sandbox).map(p=>({id:p.id,name:p.name,production:p.targets?.production?.id??null})).sort((a,b)=>a.id.localeCompare(b.id));
const aliases=(await pages('/v4/aliases','aliases')).filter(a=>a.projectId!==sandbox).map(a=>({alias:a.alias,projectId:a.projectId??null,deploymentId:a.deploymentId??a.deployment?.id??null})).sort((a,b)=>a.alias.localeCompare(b.alias));
const state={projects,aliases};const file='outputs/journey-assessment-course-2026-12-16/protected-before.json';fs.mkdirSync('outputs/journey-assessment-course-2026-12-16',{recursive:true});
if(process.argv[2]==='before'){fs.writeFileSync(file,JSON.stringify(state,null,2));console.log('Protected baseline: '+projects.length+' projects, '+aliases.length+' aliases.');}
else{assert.deepEqual(state,JSON.parse(fs.readFileSync(file)),'Protected projects/aliases changed');fs.writeFileSync(file.replace('before','after'),JSON.stringify(state,null,2));console.log('PASS all '+projects.length+' protected projects and '+aliases.length+' aliases unchanged.');}
