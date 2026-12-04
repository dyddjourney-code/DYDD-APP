// Explicit operator-only import. Production is read-only; no submissions/email/jobs.
// Payloads remain in memory and private database records, never files or logs.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const email=process.argv.find(a=>a.startsWith('--email='))?.slice(8)?.trim().toLowerCase();
if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Pass the explicitly authorized personal --email.');
const project=JSON.parse(fs.readFileSync('.vercel/project.json'));
if(project.projectId!=='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH')throw Error('Sandbox2 checkout required.');
const root='/home/openclaw/.openclaw/secrets/';
const source=JSON.parse(fs.readFileSync(root+'dydd-online-school-supabase.json'));
const target=JSON.parse(fs.readFileSync(root+'dydd-online-school-sandbox.json'));
if(source.ref!=='laojrzlqbkmirzcbcnyw'||target.ref!=='atemrshtshxoqnuevvqu')throw Error('Unexpected database targets.');
const options={auth:{persistSession:false,autoRefreshToken:false}};
const src=createClient(source.project_url,source.service_role_key,options),dst=createClient(target.project_url,target.service_role_key,options);
async function rows(query){const r=await query;if(r.error)throw Error('Private record operation failed: '+r.error.code);return r.data||[];}
const [local,domain]=email.split('@');
const canonical=['gmail.com','googlemail.com'].includes(domain)?local.split('+')[0].replaceAll('.','')+'@gmail.com':email;
// Only the requested address and its delivery-equivalent dotted Gmail spelling.
// Never match a name, another owner/admin email, a plus alias, staff or family.
const participants=await rows(src.from('assessment_participants').select('*').in('normalized_email',[email,canonical]));
if(!participants.length||participants.some(p=>p.user_id))throw Error('Expected unclaimed legacy personal identity; investigate before linking.');
const exact=participants.find(p=>p.normalized_email===email);
if(!exact)throw Error('Exact requested identity not found.');
const reports=await rows(src.from('assessment_snapshots').select('*').in('participant_id',participants.map(p=>p.id)));
if(reports.some(r=>r.user_id))throw Error('Foreign linked report: refusing import.');
const sourceHash=createHash('sha256').update(JSON.stringify(reports)).digest('hex');
const staff=await rows(src.from('assessment_group_members').select('id,group_id').in('participant_id',participants.map(p=>p.id)));
let users=[];for(let page=1;;page++){const r=await dst.auth.admin.listUsers({page,perPage:1000});if(r.error)throw Error('Auth inventory failed');users.push(...r.data.users);if(r.data.users.length<1000)break;}
let user=users.find(u=>u.email?.toLowerCase()===email);
const existingParticipants=await rows(dst.from('assessment_participants').select('*').in('normalized_email',[email,canonical]));
const existingReports=await rows(dst.from('assessment_snapshots').select('id,user_id,source,source_response_id,scores').in('id',reports.map(r=>r.id)));
if(existingParticipants.some(p=>p.user_id&&p.user_id!==user?.id)||existingReports.some(r=>r.user_id&&r.user_id!==user?.id))throw Error('Existing destination ownership conflict.');
const summary={sourceParticipants:participants.length,sourceReports:reports.length,sourceTypes:[...new Set(reports.map(r=>r.assessment_type))],groupMemberships:staff.length,existingTargetReports:existingReports.length,sourceHash,mode:'dry-run'};
if(!process.argv.includes('--apply')){console.log(JSON.stringify(summary));process.exit(0);}
// Do not duplicate records or overwrite existing destination work.
if(!user){const r=await dst.auth.admin.createUser({email,email_confirm:true,user_metadata:{full_name:exact.display_name}});if(r.error)throw Error('Private sandbox account creation failed');user=r.data.user;}
// Creating a confirmed identity produces a lifecycle event. Consume ONLY this
// bootstrap's event so the walkthrough cannot schedule welcome/assessment mail.
await rows(dst.from('dydd_lifecycle_events').update({processed_at:new Date().toISOString(),error_message:'Private Sandbox2 workspace bootstrap; no welcome mail authorized.'}).eq('user_id',user.id).eq('kind','account_verified').is('processed_at',null));
const jobs=await rows(dst.from('dydd_lifecycle_jobs').select('id,status,provider_id').eq('user_id',user.id));
if(jobs.length)throw Error('Bootstrap lifecycle jobs exist; inspect before continuing.');
for(const p of participants){const existing=existingParticipants.find(x=>x.id===p.id);if(existing)continue;await rows(dst.from('assessment_participants').insert({...p,user_id:p.id===exact.id?user.id:null}));}
for(const r of reports){if(existingReports.some(x=>x.id===r.id))continue;await rows(dst.from('assessment_snapshots').insert({...r,user_id:user.id}));}
const profiles=await rows(dst.from('school_profiles').select('id').eq('id',user.id));
if(!profiles.length)await rows(dst.from('school_profiles').insert({id:user.id,email,full_name:exact.display_name}));
const actual=await rows(dst.from('assessment_snapshots').select('*').eq('user_id',user.id));
for(const r of reports){const a=actual.find(x=>x.id===r.id);if(!a||JSON.stringify(a.scores)!==JSON.stringify(r.scores)||a.source_response_id!==r.source_response_id)throw Error('Personal report parity verification failed');}
const after=await rows(src.from('assessment_snapshots').select('*').in('participant_id',participants.map(p=>p.id)));
if(createHash('sha256').update(JSON.stringify(after)).digest('hex')!==sourceHash)throw Error('Source changed during read-only import; inspect freshness.');
console.log(JSON.stringify({...summary,mode:'applied-and-verified',targetUserId:user.id,verifiedReports:reports.length,productionUnchanged:true,staffImported:false,subscriptionsJobsOrEmailsCreated:0}));
