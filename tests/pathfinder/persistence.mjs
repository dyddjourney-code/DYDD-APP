// Explicit opt-in integration test; creates/deletes two isolated Auth identities.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
if(process.env.PATHFINDER_LIVE_TEST!=='1')throw Error('Set PATHFINDER_LIVE_TEST=1 to run isolated sandbox integration tests.');
const env=Object.fromEntries(readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1).replace(/^"|"$/g,'')];}));
assert.equal(new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname,'atemrshtshxoqnuevvqu.supabase.co','Sandbox2 only');
const options={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,options);
const clients=[],ids=[];let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const doc=title=>({title,sections:[{id:'s',blocks:[{id:'b',text:'Isolated Pathfinder test',source:{questionId:'test-prompt',revision:1,roundId:randomUUID(),capturedAt:new Date().toISOString(),text:'Captured copy'}}]}]});
try{
 for(let n=0;n<2;n++){
  const email=`pathfinder-isolation-${randomUUID()}@example.invalid`,password=randomUUID()+randomUUID();
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true});if(error)throw error;ids.push(data.user.id);
  const c=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
  const login=await c.auth.signInWithPassword({email,password});if(login.error)throw login.error;clients.push(c);
 }
 const [a,b]=clients, id=randomUUID(), mutation=randomUUID(), original=doc('Original');
 const save=async(c,rev,document,mutationId=randomUUID(),archived=null,target=id)=>{const r=await c.rpc('pathfinder_save',{p_id:target,p_expected_revision:rev,p_mutation_id:mutationId,p_document:document,p_archived:archived});if(r.error)throw r.error;return r.data;};
 const first=await save(a,0,original,mutation);ok(first.declaration.revision===1,'first save');
 const secondId=randomUUID();ok((await save(a,0,doc('Second declaration'),randomUUID(),null,secondId)).declaration.id===secondId,'multiple declarations');
 ok((await b.from('pathfinder_declarations').select('*').eq('id',id)).data.length===0,'cross-owner declaration reads isolated');
 ok((await b.from('pathfinder_versions').select('*').eq('declaration_id',id)).data.length===0,'cross-owner version reads isolated');
 const stolen=await save(b,0,doc('Not mine'));ok(stolen.conflict&&stolen.declaration===null,'cross-owner writes isolated');
 const direct=await a.from('pathfinder_declarations').update({document:doc('Bypass')}).eq('id',id);ok(!!direct.error,'direct update forbidden');
 const history=await a.from('pathfinder_versions').update({document:doc('Rewrite')}).eq('declaration_id',id);ok(!!history.error,'history immutable');
 const race=await Promise.all([save(a,1,doc('Concurrent A')),save(a,1,doc('Concurrent B'))]);ok(race.filter(r=>r.conflict).length===1&&race.filter(r=>!r.conflict&&r.declaration?.revision===2).length===1,'optimistic race has one winner');
 const retry=await save(a,0,original,mutation);ok(retry.declaration.revision===1,'idempotent retry returns original snapshot');
 ok((await save(a,0,doc('Changed retry'),mutation)).conflict,'mutation payload reuse rejected');
 const archived=await save(a,2,doc('Archived'),randomUUID(),true);ok(archived.declaration.revision===3&&archived.declaration.archived_at,'archive appends version');
 const restored=await save(a,3,original,randomUUID(),false);ok(restored.declaration.revision===4&&!restored.declaration.archived_at,'restore appends version and unarchives');
 const rows=await a.from('pathfinder_versions').select('*').eq('declaration_id',id).order('revision');ok(rows.data.length===4&&rows.data[0].document.title==='Original','immutable history persisted');
 const fresh=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);const session=await a.auth.getSession();await fresh.auth.setSession(session.data.session);
 const reload=await fresh.from('pathfinder_declarations').select('*').eq('id',id).single();ok(reload.data?.revision===4&&reload.data.document.title==='Original','fresh authenticated client persistence');
 const anon=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);ok(!!(await anon.from('pathfinder_declarations').select('*')).error,'anonymous reads forbidden');
 const anonWrite=await anon.rpc('pathfinder_save',{p_id:randomUUID(),p_expected_revision:0,p_mutation_id:randomUUID(),p_document:original});ok(!!anonWrite.error,'anonymous writes forbidden');
 console.log(`PASS: ${checks} authenticated persistence/isolation checks on Sandbox2`);
}finally{
 for(const client of clients)await client.auth.signOut({scope:'global'});
 for(const id of ids){const r=await admin.auth.admin.deleteUser(id);if(r.error)throw r.error;}
 console.log(`Cleaned up ${ids.length} isolated test identities (cascade deletes declarations/versions).`);
}
