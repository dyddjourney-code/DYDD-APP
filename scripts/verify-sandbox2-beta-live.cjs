// Real Auth/DB synthetic-only acceptance. No provider sends: generateLink is non-sending.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {createClient}=require('@supabase/supabase-js'),load=require('./fruitlife-test-load.cjs');
const config=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));
assert.equal(config.ref,'atemrshtshxoqnuevvqu');
Object.assign(process.env,{NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox',NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF:config.ref,NEXT_PUBLIC_SUPABASE_URL:config.project_url,VERCEL_PROJECT_ID:'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH',DYDD_SANDBOX_EMAIL_ENABLED:'true'});
const db=createClient(config.project_url,config.service_role_key,{auth:{persistSession:false,autoRefreshToken:false}}),anon=()=>createClient(config.project_url,config.anon_key,{auth:{persistSession:false,autoRefreshToken:false}});
const {hasSandbox2BetaAccess,betaRecipientAllowed}=load('lib/beta/access.ts',{'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db}});
const ids=[],invites=[],checks=[],fixtures=[],check=(name,value)=>{assert(value,name);checks.push(name)};
(async()=>{try{
 const stamp=Date.now();
 for(let i=0;i<3;i++){
  const email=`s2-beta-qa-${stamp}-${i}@example.invalid`,password=crypto.randomBytes(24).toString('base64url')+'Aa9!';
  const gen=await db.auth.admin.generateLink({type:'signup',email,password,options:{redirectTo:'https://dydd-online-school-sandbox-2.vercel.app/auth/callback?next=%2Fhq',data:{full_name:'Synthetic beta QA '+i}}});
  assert.ifError(gen.error);const user=gen.data.user;ids.push(user.id);
  if(i<2){const row=await db.from('dydd_s2_beta_invitations').insert({recipient_email:email,recipient_name:'Synthetic QA '+i}).select('id').single();assert.ifError(row.error);invites.push(row.data.id);}
  check('unverified denied '+i,!await hasSandbox2BetaAccess(user.id));
  const client=anon(),verified=await client.auth.verifyOtp({token_hash:gen.data.properties.hashed_token,type:'signup'});assert.ifError(verified.error);check('genuine verification '+i,Boolean(verified.data.user.email_confirmed_at));
  const signed=await client.auth.signInWithPassword({email,password});assert.ifError(signed.error);check('ordinary password login '+i,signed.data.user.id===user.id);
  check('recipient entitlement '+i,await hasSandbox2BetaAccess(user.id)===(i<2));
  fixtures.push({id:user.id,email,password,session:signed.data.session,invitationId:invites[i]});
  const direct=await client.from('dydd_s2_beta_invitations').select('*');check('user cannot enumerate invitations '+i,Boolean(direct.error));
 }
 const directAnon=await anon().from('dydd_s2_beta_invitations').select('*');check('anonymous cannot enumerate invitations',Boolean(directAnon.error));
 check('other recipient not eligible',!await betaRecipientAllowed('uninvited@example.invalid'));
 process.env.VERCEL_PROJECT_ID='prj_5EC6sfJe9DpGYW59L94iwppeMYUg';check('original sandbox cannot consult beta entitlement',!await hasSandbox2BetaAccess(ids[0]));check('original sandbox invitation eligibility denied',!await betaRecipientAllowed(fixtures[0].email));
 process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='production';check('production cannot consult beta entitlement',!await hasSandbox2BetaAccess(ids[0]));
 process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='sandbox';process.env.VERCEL_PROJECT_ID='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';
 // Real saved personal progress and another user's denial through RLS.
 const course='spiritual-gifts-service',lesson='beta-synthetic-owned-fixture';
 const saved=await db.from('passport_lesson_completions').insert({user_id:ids[0],course_slug:course,lesson_slug:lesson});assert.ifError(saved.error);
 for(let i=0;i<3;i++){
  const c=anon();assert.ifError((await c.auth.setSession(fixtures[i].session)).error);
  const read=await c.from('passport_lesson_completions').select('*').eq('user_id',ids[0]).eq('lesson_slug',lesson);assert.ifError(read.error);check('progress ownership '+i,(read.data.length>0)===(i===0));
 }
 const foreign=anon();assert.ifError((await foreign.auth.setSession(fixtures[1].session)).error);const badWrite=await foreign.from('passport_lesson_completions').insert({user_id:ids[0],course_slug:course,lesson_slug:lesson+'-foreign'});check('other-user progress write denied',Boolean(badWrite.error));
 // Synthetic mail is blocked before ledger/provider submission, even when invited.
 const policy=load('lib/email/sandbox-policy.ts',{'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db}});check('synthetic provider transport blocked',await policy.sandboxBetaTransportBlocked(fixtures[0].email));
 fs.writeFileSync('tmp/beta-qa-fixtures.json',JSON.stringify({fixtures,ids,invites}),{mode:0o600});
 fs.writeFileSync('outputs/beta-readiness-20261219/real-auth-db.json',JSON.stringify({status:'PASS',checks,syntheticAccounts:3,realRecipients:0,providerSends:0,fixturesPendingCleanup:true},null,2));console.log(JSON.stringify({status:'PASS',checks,syntheticAccounts:3,providerSends:0}));
 }catch(error){for(const id of invites)await db.from('dydd_s2_beta_invitations').delete().eq('id',id);for(const id of ids)await db.auth.admin.deleteUser(id);throw error;}
})().catch(e=>{console.error(e.message);process.exitCode=1});
