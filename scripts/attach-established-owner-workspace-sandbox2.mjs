// One-off operator migration of the previously authorized private owner workspace.
// No web entry/privilege policy; requires both operator email and target account UUID.
import fs from 'node:fs';import {createHash} from 'node:crypto';import {createClient} from '@supabase/supabase-js';
const email=process.argv.find(a=>a.startsWith('--email='))?.slice(8),userId=process.argv.find(a=>a.startsWith('--user='))?.slice(7);
if(!email||!userId)throw Error('Pass authorized --email and --user; dry-run is default.');
if(JSON.parse(fs.readFileSync('.vercel/project.json')).projectId!=='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH')throw Error('Sandbox2 checkout required');
const c=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));if(c.ref!=='atemrshtshxoqnuevvqu')throw Error('Sandbox required');
const db=createClient(c.project_url,c.service_role_key,{auth:{persistSession:false}}),bucket=db.storage.from('assessment-report-pdfs');
const who=await db.auth.admin.getUserById(userId);if(who.data.user?.email!==email)throw Error('Exact target identity mismatch');
async function rows(q){const r=await q;if(r.error)throw Error('Private workspace operation: '+r.error.code);return r.data||[];}
const originals=new Map();async function read(path){const r=await bucket.download(path);if(r.error)throw Error('Private owner source not found');const bytes=Buffer.from(await r.data.arrayBuffer());originals.set(path,createHash('sha256').update(bytes).digest('hex'));return JSON.parse(bytes.toString());}
const report=await read('sandbox-owner/john-assessment-report.json'),profile=await read('sandbox-profiles/jordan.json'),workbook=await read('preview-reflections/new/discover-your-divine-design.json'),passport=await read('preview-passport/new/checklist.json');
if(report.all?.length!==1||report.all[0].id!=='bed1371d-b769-4f6e-a70d-7e1a75945660')throw Error('Approved source provenance differs; inspect first');
const exact=(await rows(db.from('assessment_participants').select('id').eq('user_id',userId)))[0];if(!exact)throw Error('Personal source linkage required');
const summary={approvedReports:report.all.length,workbookRounds:workbook.rounds.length,workbookEntries:workbook.entries.length,profilePhoto:Boolean(profile.photo),completedLessons:Object.values(passport.completed).reduce((n,l)=>n+l.length,0),existingAwards:passport.awards.length};
if(!process.argv.includes('--apply')){console.log(JSON.stringify({...summary,mode:'dry-run'}));process.exit()}
// Insert the already approved private report projection, not a new submission.
const r=report.all[0];
// Snapshot/completion triggers must be consumed in the SAME transaction as
// history import, before a concurrent lifecycle worker can enqueue mail.
const management=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/supabase-project.json'));
const literal=value=>"'"+JSON.stringify(value).replaceAll("'","''")+"'::jsonb";
const insert=(table,records)=>`insert into public.${table} select * from jsonb_populate_recordset(null::public.${table},${literal(records)}) on conflict do nothing;`;
const completed=Object.entries(passport.completed).flatMap(([course_slug,lessons])=>lessons.map(lesson_slug=>({user_id:userId,course_slug,lesson_slug,completed_at:new Date().toISOString()})));
const query='begin;'+insert('assessment_snapshots',[{...r,user_id:userId,participant_id:exact.id}])+insert('passport_lesson_completions',completed)+`update public.dydd_lifecycle_events set processed_at=now(),error_message='Private owner workspace history import; no lifecycle scheduling authorized.' where user_id='${who.data.user.id}' and processed_at is null;commit;`;
const applied=await fetch('https://api.supabase.com/v1/projects/'+c.ref+'/database/query',{method:'POST',headers:{Authorization:'Bearer '+management.management_access_token,'Content-Type':'application/json'},body:JSON.stringify({query})});
if(!applied.ok)throw Error('Atomic sandbox history import failed; inspect privately.');
if(!(await rows(db.from('basecamp_profiles').select('user_id').eq('user_id',userId))).length){
 let photoPath=null;if(profile.photo){const bytes=Buffer.from(profile.photo.bytes,'base64');photoPath=userId+'/established-owner-profile.jpg';const upload=await db.storage.from('basecamp-photos').upload(photoPath,bytes,{contentType:profile.photo.type,upsert:false});if(upload.error)throw Error('Private photo migration failed');const actual=await db.storage.from('basecamp-photos').download(photoPath);if(actual.error||createHash('sha256').update(Buffer.from(await actual.data.arrayBuffer())).digest('hex')!==createHash('sha256').update(bytes).digest('hex'))throw Error('Profile photo parity failed');}
 await rows(db.from('basecamp_profiles').insert({user_id:userId,display_name:profile.profile.display_name,bio:profile.profile.bio,fun_facts:profile.profile.fun_facts,revision:profile.profile.revision,photo_path:photoPath}));
}
for(const row of workbook.rounds){const existing=await rows(db.from('reflection_rounds').select('user_id').eq('id',row.id));if(existing.some(x=>x.user_id!==userId))throw Error('Workbook ownership conflict');if(!existing.length)await rows(db.from('reflection_rounds').insert({...row,user_id:userId}));}
for(const row of workbook.entries){const existing=await rows(db.from('reflection_entries').select('user_id').eq('id',row.id));if(existing.some(x=>x.user_id!==userId))throw Error('Entry ownership conflict');if(!existing.length)await rows(db.from('reflection_entries').insert({...row,user_id:userId}));}
// Only saved checklist completions/awards, never manufacture course completion.
if(passport.awards.length)await rows(db.from('passport_awards').upsert(passport.awards.map(badge_key=>({user_id:userId,badge_key,evidence:{source:'retained_owner_checklist'}})),{onConflict:'user_id,badge_key',ignoreDuplicates:true}));
const actual=await rows(db.from('reflection_entries').select('*').eq('user_id',userId));for(const row of workbook.entries){const match=actual.find(x=>x.id===row.id);if(!match||match.response!==row.response||match.revision!==row.revision||match.question_id!==row.question_id)throw Error('Workbook parity mismatch');}
for(const [path,hash] of originals){const current=await bucket.download(path);if(current.error||createHash('sha256').update(Buffer.from(await current.data.arrayBuffer())).digest('hex')!==hash)throw Error('Original owner workspace changed');}
console.log(JSON.stringify({...summary,mode:'applied-and-verified',originalPrivateObjectsUnchanged:true,emailsOrSubmissions:0}));
