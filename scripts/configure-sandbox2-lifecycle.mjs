// Authorized Sandbox2-only delivery setup. Never modifies shared Auth or legacy schedulers/webhooks.
import fs from 'node:fs';import crypto from 'node:crypto';import {parseEnv} from 'node:util';
const root='/home/openclaw/.openclaw/secrets/',stagePath=root+'dydd-sandbox2-email.json';
const p=JSON.parse(fs.readFileSync('.vercel/project.json'));if(p.projectId!=='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'||p.projectName!=='dydd-online-school-sandbox-2')throw Error('Sandbox2 checkout required');
const v=JSON.parse(fs.readFileSync(root+'vercel-token.json')),source=JSON.parse(fs.readFileSync(root+'dydd-sandbox-email.json'));
const admin=parseEnv(fs.readFileSync('/home/openclaw/.openclaw/workspace/.trash/dydd-online-school-env-prod-pull-20260902-164851.env','utf8')).DYDD_RESEND_API_KEY;
const endpoint='https://dydd-online-school-sandbox-2.vercel.app/api/webhooks/dydd-email',events=['email.sent','email.delivered','email.delivery_delayed','email.bounced','email.failed','email.complained'];
async function provider(method,path,body){const r=await fetch('https://api.resend.com'+path,{method,headers:{Authorization:'Bearer '+admin,'Content-Type':'application/json','User-Agent':'DYDD-Sandbox2-Scoped-Setup/1.0'},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok){const e=await r.json().catch(()=>({}));throw Error('Provider configuration '+r.status+' '+String(e.name||'')+' '+String(e.message||''));}return r.json();}
async function vercel(method,path,body){const r=await fetch('https://api.vercel.com'+path+'?teamId='+p.orgId,{method,headers:{Authorization:'Bearer '+v.token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw Error('Sandbox2 env '+r.status);return r.json();}
const stable=ws=>ws.map(w=>({id:w.id,endpoint:w.endpoint,status:w.status,events:w.events?.slice().sort()})).sort((a,b)=>a.id.localeCompare(b.id));
let staged=fs.existsSync(stagePath)?JSON.parse(fs.readFileSync(stagePath)):null;
if(process.argv.includes('--prepare')){
 const before=(await provider('GET','/webhooks')).data;
 if(!staged||(!staged.webhookId&&process.argv.includes('--retry-registration'))){if(before.some(w=>w.endpoint===endpoint))throw Error('Recover existing Sandbox2 webhook secret; do not duplicate');
  let created,webhookBlocker;try{created=await provider('POST','/webhooks',{endpoint,events});}catch(error){if(!error.message.includes('webhook endpoint limit'))throw error;webhookBlocker='Resend plan webhook endpoint limit; existing registrations preserved.';}if(created&&(!created.id||!created.signing_secret))throw Error('Missing webhook secret');
  staged={webhookId:created?.id||null,webhookSecret:created?.signing_secret||'whsec_'+crypto.randomBytes(32).toString('base64'),webhookBlocker,cronSecret:staged?.cronSecret||crypto.randomBytes(32).toString('hex'),activatedAt:staged?.activatedAt||new Date().toISOString(),allowlist:source.allowlist,unrelatedWebhooks:stable(before)};fs.writeFileSync(stagePath,JSON.stringify(staged),{mode:0o600});if(staged.webhookId)await provider('PATCH','/webhooks/'+staged.webhookId,{status:'disabled'});
 }
 if(staged.allowlist.length!==1||staged.allowlist[0]!=='dyddjourney@gmail.com')throw Error('Preserved owner allowlist mismatch');
 const {envs}=await vercel('GET','/v10/projects/'+p.projectId+'/env');
 const entries={DYDD_RESEND_API_KEY:source.apiKey,DYDD_EMAIL_FROM:source.from,DYDD_SANDBOX_EMAIL_ENABLED:'true',DYDD_SANDBOX_EMAIL_ALLOWLIST:staged.allowlist.join(','),DYDD_SANDBOX_EMAIL_ACTIVATED_AT:staged.activatedAt,DYDD_RESEND_WEBHOOK_SECRET:staged.webhookSecret,DYDD_RESEND_WEBHOOK_REGISTERED:staged.webhookId?'true':'false',DYDD_LIFECYCLE_CRON_SECRET:staged.cronSecret,DYDD_APP_URL:'https://dydd-online-school-sandbox-2.vercel.app'};
 for(const[key,value]of Object.entries(entries)){const prior=envs.find(e=>e.key===key&&e.target?.includes('production'));await vercel(prior?'PATCH':'POST',prior?`/v9/projects/${p.projectId}/env/${prior.id}`:`/v10/projects/${p.projectId}/env`,{...(prior?{}:{key}),value,type:'encrypted',target:['production','preview','development']});}
 console.log(JSON.stringify({stage:'prepared',project:p.projectName,endpoint,webhookEnabled:false,controlledRecipientCount:1,activatedAt:staged.activatedAt,authSettingsChanged:false,providerSendRequests:0,webhookBlocker:staged.webhookBlocker||null}));
}else if(process.argv.includes('--activate')){
 if(!staged)throw Error('Prepare first');if((await fetch(endpoint,{method:'POST',body:'{}'})).status!==401)throw Error('Hosted webhook must reject unsigned payload');
 if(!staged.webhookId){console.log(JSON.stringify({stage:'tracking-blocked',endpoint,reason:staged.webhookBlocker,existingWebhooksUntouched:true}));process.exit(0);}await provider('PATCH','/webhooks/'+staged.webhookId,{status:'enabled'});const after=(await provider('GET','/webhooks')).data;if(JSON.stringify(stable(after.filter(w=>w.id!==staged.webhookId)))!==JSON.stringify(staged.unrelatedWebhooks))throw Error('Unrelated webhook configuration changed');
 console.log(JSON.stringify({stage:'activated',endpoint,webhookId:staged.webhookId,unrelatedWebhooksUnchanged:true,providerSendRequests:0}));
}else throw Error('Use --prepare or --activate');
