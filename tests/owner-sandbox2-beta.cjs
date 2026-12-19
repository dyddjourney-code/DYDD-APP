const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let privateOwner=true,authorized=true,ownerReads=0,requests=[],revalidations=0;
const proxy={sandbox2OwnerRequest:async p=>{requests.push(p);return {link:'https://dydd-online-school-sandbox-2.vercel.app/login?mode=signup&next=%2Fhq',invitations:[]}}};
const actions=load('app/owner/guest-access/sandbox2-actions.ts',{
 './actions':{requireGuestAccessOwner:async()=>{ownerReads++;if(!authorized)throw Error('FORBIDDEN')}},
 '@/lib/private-owner':{isPrivateOwnerConsole:()=>privateOwner},
 '@/lib/public-assessments/individual-guest-access':{validateIndividualRecipient:(email,name)=>{if(!email.includes('@'))throw Error('invalid');return {recipient_email:email.trim().toLowerCase(),recipient_name:name.trim()}}},
 '@/lib/public-assessments/guest-capability':{guestSessionId:id=>{assert.match(id,/^[0-9a-f-]{36}$/);return id}},
 './sandbox2-proxy':proxy,'next/cache':{revalidatePath:()=>revalidations++}
});
const id='00000000-0000-4000-8000-000000000001';
const form=new FormData();form.set('recipient_email','TEST@example.invalid');form.set('recipient_name','Synthetic tester');form.set('id',id);form.set('request_id',id);
(async()=>{
 for(const privateFlag of [false,true]){privateOwner=privateFlag;authorized=false;for(const fn of [()=>actions.listSandbox2Invitations(),...['createSandbox2Invitation','revokeSandbox2Invitation','sendSandbox2Invitation','assignSandbox2BaseRate'].map(k=>()=>actions[k]({message:''},form))])await assert.rejects(fn());assert.equal(requests.length,0);}
 privateOwner=true;authorized=true;
 await actions.listSandbox2Invitations();assert.deepEqual(requests.pop(),{action:'list'});
 const created=await actions.createSandbox2Invitation({message:''},form);assert.match(created.message,/No email was sent/);assert.deepEqual(requests.pop(),{action:'create',recipient_email:'test@example.invalid',recipient_name:'Synthetic tester'});assert.equal(requests.length,0,'create never sends');
 await actions.revokeSandbox2Invitation({message:''},form);assert.deepEqual(requests.pop(),{action:'revoke',id});
 await actions.sendSandbox2Invitation({message:''},form);assert.deepEqual(requests.pop(),{action:'send',id,request_id:id});
 form.set('enabled','enable');form.set('reason','Owner-approved synthetic verification');await actions.assignSandbox2BaseRate({message:''},form);assert.deepEqual(requests.pop(),{action:'assign_rate',recipient_email:'test@example.invalid',enabled:true,reason:'Owner-approved synthetic verification'});form.set('reason','short');await actions.assignSandbox2BaseRate({message:''},form);assert.equal(requests.length,0,'short audit reason rejected before proxy');
 form.set('recipient_email','invalid');await actions.createSandbox2Invitation({message:''},form);assert.equal(requests.length,0);
 // Proxy transport is mocked: no endpoint or provider is contacted.
 const oldFetch=global.fetch,oldKey=process.env.DYDD_SANDBOX2_BETA_OWNER_KEY;
 try{
  const {sandbox2OwnerRequest}=load('app/owner/guest-access/sandbox2-proxy.ts',{});
  delete process.env.DYDD_SANDBOX2_BETA_OWNER_KEY;await assert.rejects(()=>sandbox2OwnerRequest({action:'list'}),/not configured/);
  process.env.DYDD_SANDBOX2_BETA_OWNER_KEY='synthetic-only';let response={ok:true,json:async()=>({link:'https://dydd-online-school-sandbox-2.vercel.app/login?mode=signup&next=%2Fhq'})};
  global.fetch=async(url,options)=>{assert.equal(url,'https://dydd-online-school-sandbox-2.vercel.app/api/beta/owner');assert.equal(options.headers.Authorization,'Bearer synthetic-only');assert.equal(options.cache,'no-store');assert.equal(options.redirect,'error');assert.deepEqual(JSON.parse(options.body),{action:'create',recipient_email:'test@example.invalid'});return response};
  await sandbox2OwnerRequest({action:'create',recipient_email:'test@example.invalid'});
  for(const link of ['https://example.invalid/signup','https://dydd-online-school-sandbox-2.vercel.app/login']){response={ok:true,json:async()=>({link})};await assert.rejects(()=>sandbox2OwnerRequest({action:'create',recipient_email:'test@example.invalid'}),/Invalid Sandbox2 signup/);}
  response={ok:false};await assert.rejects(()=>sandbox2OwnerRequest({action:'create',recipient_email:'test@example.invalid'}),/request failed/);
 }finally{global.fetch=oldFetch;if(oldKey===undefined)delete process.env.DYDD_SANDBOX2_BETA_OWNER_KEY;else process.env.DYDD_SANDBOX2_BETA_OWNER_KEY=oldKey;}
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
 const {CreateGuestGrantForm}=load('app/owner/guest-access/create-form.tsx',{
  react:{...React,useState:value=>[value,()=>{}],useTransition:()=>[false,()=>{}],useActionState:()=>[{message:''},()=>{},false]},
  'next/navigation':{useRouter:()=>({replace:()=>{}}),useSearchParams:()=>new URLSearchParams()},
  './sandbox2-actions':actions,'./actions':{createGuestAccessGrant:()=>{}},'./volunteer-actions':{createVolunteerInvitation:()=>{}},
  './volunteer-controls':{CopyVolunteerInvitation:()=>null},'./grant-controls':{CopyGuestPassLink:()=>null},'./guest-access.module.css':{}
 });
 const sandboxMarkup=renderToStaticMarkup(React.createElement(CreateGuestGrantForm,{betaTarget:'sandbox2',privateOwner:true,showVolunteer:true}));
 assert.match(sandboxMarkup,/Beta access target/);assert.match(sandboxMarkup,/Published app/);assert.match(sandboxMarkup,/Sandbox2 only/);assert.match(sandboxMarkup,/exact invited, verified email/);assert(!sandboxMarkup.includes('Free lifetime personal all-access'));
 const publishedMarkup=renderToStaticMarkup(React.createElement(CreateGuestGrantForm,{betaTarget:'published',privateOwner:true,showVolunteer:true}));assert.match(publishedMarkup,/Free lifetime personal all-access/);
 const guestMarkup=renderToStaticMarkup(React.createElement(CreateGuestGrantForm,{}));assert.match(guestMarkup,/Create individual pass/);assert(!guestMarkup.includes('Beta access target'));
 assert(ownerReads>=8);assert.equal(revalidations,4);console.log('PASS Sandbox2: both guards on all actions; fixed server-only destination; create never sends; explicit send/revoke IDs; input and link validation; fail-closed transport. All requests mocked; no provider calls.');
})().catch(e=>{console.error(e);process.exitCode=1});
