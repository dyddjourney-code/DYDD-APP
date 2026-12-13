/** Native Chromium UI acceptance. Never authenticates a real account.
 * CLEANUP_BASE=http://localhost:3158 CLEANUP_OUT=outputs/ui-cleanup-beta-20261213 node scripts/verify-ui-cleanup-beta.mjs
 * Browser API requests (including GETs) and ALL non-GET network requests are in-memory only.
 * Protected owner cookie permits SSR shells. Read-only REST preflight rejects Waypoints if SSR could auto-link a subscription.
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import load from './fruitlife-test-load.cjs';
import {launchReviewBrowser,authenticateReviewPage} from './journey-review-browser.mjs';
const base=(process.env.CLEANUP_BASE||'http://localhost:3158').replace(/\/$/,'');
assert(['http://localhost:3158','https://dydd-online-school-sandbox-2.vercel.app'].includes(base),'Only local3158 or canonical Sandbox2 permitted');
const out=path.resolve(process.env.CLEANUP_OUT||'outputs/ui-cleanup-beta-20261213');fs.mkdirSync(out,{recursive:true});
const review=''; // Middleware intentionally strips owner review links; authenticated shell required.
const env=Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>/^[A-Z0-9_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1).trim().replace(/^['"]|['"]$/g,'')];}));
const ownerCookies=JSON.parse(fs.readFileSync(process.env.CLEANUP_SESSION||'/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json','utf8')).cookies;
// Credential values never enter report, stdout, URLs, or browser JS. This GET-only
// preflight is necessary because anonymous Waypoints redirects at middleware.
async function waypointSsrSafety(){
 const cookie=ownerCookies.filter(c=>c.name.startsWith('sb-')).sort((a,b)=>a.name.localeCompare(b.name)).map(c=>c.value).join('');
 const session=JSON.parse(cookie.startsWith('base64-')?Buffer.from(cookie.slice(7),'base64url').toString():cookie);
 const url=env.NEXT_PUBLIC_SUPABASE_URL;assert(new URL(url).hostname==='atemrshtshxoqnuevvqu.supabase.co','Sandbox2 DB only');
 const claims=JSON.parse(Buffer.from(session.access_token.split('.')[1],'base64url').toString());assert(/^[0-9a-f-]{36}$/i.test(claims.sub));
 const headers={apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY};
 // Read-only identity check also works when normal SSR needs to refresh the
 // existing owner cookie. No sign-in, token generation or refresh is performed here.
 const ur=await fetch(url+'/auth/v1/admin/users/'+claims.sub,{method:'GET',headers,signal:AbortSignal.timeout(20000)});assert(ur.ok,'Cannot read protected owner identity');const user=await ur.json();assert(user.id===claims.sub&&user.email);

 const q=new URLSearchParams({select:'user_id',status:'eq.active',or:`(user_id.eq.${user.id},email.eq.${user.email.trim().toLowerCase()})`});
 const r=await fetch(url+'/rest/v1/dydd_waypoint_subscriptions?'+q,{method:'GET',headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY},signal:AbortSignal.timeout(20000)});assert(r.ok,'Cannot prove SSR subscription read-only; fail closed');const rows=await r.json();
 assert(rows.some(v=>v.user_id===user.id)||!rows.some(v=>!v.user_id),'Unsafe: Waypoints SSR would attach an unlinked active email subscription. Harness will not navigate there.');
 return {checked:true,method:'GET only',safe:true,activeOwned:rows.some(v=>v.user_id===user.id),checkedAt:new Date().toISOString()};
}

const plans=load('lib/circles/plan.ts');
const plan={...plans.blankCirclePlan(),name:'Isolated Beta Circle',startDate:new Date(Date.now()+86400000*7).toISOString().slice(0,10),time:'18:30',location:'Isolated meeting room',expectedPeople:'6'};
const now=Date.now(),event={id:'beta-event',title:'Isolated Scripture Gathering',description:'An isolated test conversation with no real registration or email.',starts_at:new Date(now+86400000*3).toISOString(),ends_at:new Date(now+86400000*3+3600000).toISOString(),timezone:'America/New_York',capacity:12,status:'published',confirmed_count:2,waitlist_count:0,waitlist_enabled:true,format:'drop_in',topic:'Purpose',location:'Fixture room',ticket_mode:'free'};
const report={base,started:new Date().toISOString(),results:[],requests:[],errors:[],limits:['Real deployed/local React UI; native Chromium mouse/touch/keyboard.','All browser API GETs and all non-GET requests fulfilled locally or denied; fixture state exists only in process memory.','Existing protected owner cookie for SSR; GET-only Supabase user/subscription safety preflight. No DB mutation, email, charge, account or server configuration changes.','Waypoints SSR fails closed unless GET-only preflight proves no subscription auto-link branch can execute.','Fixture acceptance is NOT backend authorization, persistence, delivery, payment, physical-device or full accessibility certification.']};
const save=()=>fs.writeFileSync(path.join(out,'qa.json'),JSON.stringify(report,null,2));
try{report.ssrSafety=await waypointSsrSafety();save();}catch(e){report.status='BLOCKED';report.error=e.message;save();throw Error('SSR safety preflight blocked: '+e.message);}
const browser=await launchReviewBrowser();await browser.setCookie(...ownerCookies.map(c=>({name:c.name,value:c.value,domain:new URL(base).hostname,path:'/',secure:base.startsWith('https:')})));let page;let state;
function reset(){state={role:'leader',phase:'active',circles:[{id:'beta-circle',status:'active',revision:1,name:plan.name,role:'leader',plan:structuredClone(plan),updated_at:new Date().toISOString()}],registrations:[],members:[],consents:{people:false,insights:false},fail:{}};}reset();
function fixture(u,method,body){const p=u.pathname;const key=method+' '+p;if(state.fail[key]){state.fail[key]--;return [503,{error:'Isolated temporary failure. Please retry.',message:'Isolated temporary failure. Please retry.'}];}
if(p==='/api/commerce/subscriptions')return [200,{subscriptions:[{id:'isolated-subscription',capability:'circle_leadership',status:'active',cancelPending:false,paidThrough:'2027-01-13T00:00:00Z',renewsAt:'2027-01-13T00:00:00Z'}]}];
if(p==='/api/base-camp/arrival')return [200,{status:'verified'}];
if(p==='/api/course-progress')return [200,{signedIn:true,completed:[],awards:[],complete:false}];
if(p.includes('reflections')||p.includes('metadata'))return [200,{signedIn:true,round:null,rounds:[],entries:[],reports:[],journeyReports:[]}];
if(p==='/api/stripe/test-purchase-options')return [200,{renewalReview:false,personal:true,lifetime:false,leadership:true,count:0,couples:false,verified:true}];
if(p==='/api/commerce/leader-credit')return [200,{explicit:false,leaderId:null,leaders:[]}];
if(p==='/api/circles/data')return [200,{members:[],actor:{signedIn:true}}];
if(p==='/api/circles'){
 if(method==='GET')return [200,{circles:state.circles,canCreate:true,leadership:true}];
 if(body.plan){const c={id:body.id||'beta-created',status:body.status||'draft',revision:(body.revision||0)+1,plan:body.plan,updated_at:new Date().toISOString()};state.circles=[c,...state.circles.filter(v=>v.id!==c.id)];return [200,{circle:c}];}
}
if(p==='/api/circles/operations'){
 if(method==='GET'&&!u.searchParams.get('circleId'))return [200,{circles:state.circles.map(c=>({...c,role:state.role})),approvals:[],canCreate:state.phase==='active',leadership:true}];
 const c=state.circles.find(c=>c.id===(body.circleId||u.searchParams.get('circleId')))||state.circles[0];
 if(method==='GET')return [200,{circle:{...c,role:state.role},role:state.role,lifecycle:{phase:state.phase,canInvite:state.phase==='active'},members:state.members,consents:state.consents,callouts:[],outbox:[]}];
 if(body.action==='consent')state.consents={people:!!body.people,insights:!!body.insights};
 if(body.action==='invite')state.members.push({id:'beta-invited',name:body.name,status:'invited',role:'participant'});
 if(body.action==='revoke_invite')state.members=state.members.filter(m=>m.id!==body.membershipId);
 return [200,{ok:true}];
}
if(p==='/api/circles/couples')return [200,{members:[],pending:'Both people must explicitly consent.'}];
if(p==='/api/circles/field-guide')return [200,{sessions:[],notes:[],resources:[]}];
if(p==='/api/fireside')return [200,{events:[event],registrations:state.registrations,media:[{id:'beta-media',title:'Isolated Purpose Teaching',description:'Fixture library teaching',kind:'audio',media_type:'audio',topic:'Purpose',access:'public'},{id:'beta-archive',title:'Isolated Archived Teaching',description:'Archived fixture',kind:'audio',media_type:'audio',topic:'Faith',access:'public',archived:true}],settings:{inquiries_enabled:true},actor:{signedIn:true,isMember:true,isHost:false}}];
if(p==='/api/fireside/register'){if(body.action==='cancel')state.registrations=[];else state.registrations=[{id:'beta-registration',event_id:event.id,status:'confirmed'}];return [200,{registration:state.registrations[0]||{status:'cancelled'}}];}
if(p==='/api/fireside/inquiries')return [200,{ok:true}];
if(p==='/api/fireside/media')return [200,{url:base+'/qa-isolated-resource',kind:'resource'}];
if(p==='/api/waypoints/subscribe')return [200,{message:'Isolated subscription saved. No email sent.'}];
if(p==='/api/waypoints/unsubscribe')return [200,{message:'Isolated subscription removed.'}];
return [403,{error:'Unrecognized API blocked by isolated QA harness',message:'Unrecognized API blocked by isolated QA harness'}];}
async function newPage(width=1366){if(page)await page.close();page=await browser.newPage();await authenticateReviewPage(page);await page.setViewport({width,height:width<500?844:1000,isMobile:width<500,hasTouch:width<500});page.setDefaultTimeout(18000);await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);page.on('pageerror',e=>report.errors.push({message:e.message,test:report.current}));await page.setRequestInterception(true);page.on('request',async r=>{if(r.isInterceptResolutionHandled())return;try{const u=new URL(r.url());const method=r.method();if(!['GET','HEAD'].includes(method)||u.pathname.startsWith('/api/')){let body={};try{body=JSON.parse(r.postData()||'{}');}catch{}const [status,data]=fixture(u,method,body);report.requests.push({test:report.current,method,path:u.pathname,action:body.action,...(body.action==='consent'?{people:body.people,insights:body.insights}:{}),status,isolated:true});await r.respond({status,contentType:'application/json',body:JSON.stringify(data)});return;}
 if(u.origin!==base&&!['data:','blob:','about:'].includes(u.protocol)){await r.abort();return;}
 if(u.pathname==='/qa-isolated-resource'){await r.respond({status:200,contentType:'text/plain',body:'Isolated resource; no external provider accessed.'});return;}
 await r.continue();}catch(e){report.errors.push({message:e.message,test:report.current});if(!r.isInterceptResolutionHandled())await r.abort();}});return page;}
async function go(route){await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:75000});await page.waitForFunction(()=>document.readyState!=='loading');}
async function click(re,scope='body'){
 const spec={source:re.source,flags:re.flags,scope};
 await page.waitForFunction(({source,flags,scope})=>[...document.querySelectorAll(scope+' button,'+scope+' a,'+scope+' summary')].some(e=>new RegExp(source,flags).test((e.getAttribute('aria-label')||e.textContent).trim())&&!e.disabled),{timeout:18000},spec);
 const find=async()=> (await page.evaluateHandle(({source,flags,scope})=>[...document.querySelectorAll(scope+' button,'+scope+' a,'+scope+' summary')].find(e=>new RegExp(source,flags).test((e.getAttribute('aria-label')||e.textContent).trim())&&!e.disabled),spec)).asElement();
 let h=await find();assert(h,'Missing native target '+re);
 // A successful save remounts Circle details closed. Open each native disclosure;
 // never set the open property or invoke a hidden handler to manufacture success.
 const summaries=await h.evaluateHandle(e=>{const rows=[];for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open&&p.querySelector(':scope > summary')!==e)rows.unshift(p.querySelector(':scope > summary'));return rows;});
 for(const summary of (await summaries.getProperties()).values()){const e=summary.asElement();if(e){await e.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await e.click();}}
 await h.dispose();h=await find();
 await h.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
 await page.waitForFunction(e=>{if(!e?.isConnected||!e.checkVisibility())return false;const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return b.width>0&&b.height>0&&(hit===e||e.contains(hit));},{timeout:6000},h);
 const box=await h.boundingBox();assert(box);if(page.viewport().hasTouch)await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);else await h.click();await h.dispose();
}
async function type(selector,value){await page.waitForSelector(selector,{visible:true});await page.click(selector);await page.keyboard.down('Control');await page.keyboard.press('KeyA');await page.keyboard.up('Control');await page.keyboard.press('Backspace');await page.type(selector,value);}
async function textWait(text){await page.waitForFunction(t=>document.body.innerText.includes(t),{},text);}
async function shot(name){await page.screenshot({path:path.join(out,'qa-'+name+'.jpg'),type:'jpeg',quality:82,fullPage:false});}
async function overflow(label){const s=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,dialogs:[...document.querySelectorAll('dialog[open],[role="dialog"]')].filter(e=>e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,client:e.clientWidth,scroll:e.scrollWidth}})}));assert(s.scroll<=s.width+1,label+' document overflow '+JSON.stringify(s));for(const d of s.dialogs){assert(d.left>=-1&&d.right<=s.width+1,label+' dialog outside viewport');assert(d.scroll<=d.client+1,label+' dialog content overflow');}return s;}
async function test(name,fn){if(process.env.CLEANUP_TESTS&&!new RegExp(process.env.CLEANUP_TESTS).test(name))return;report.current=name;try{await fn();report.results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){report.results.push({name,status:'FAIL',error:e.message,context:await page?.evaluate(()=>({path:location.pathname,title:document.title,headings:[...document.querySelectorAll('h1,h2')].map(e=>e.textContent.trim()).slice(0,12),dialogs:document.querySelectorAll('dialog[open]').length})).catch(()=>null)});await shot(name.replace(/[^a-z0-9]+/gi,'-')+'-failure').catch(()=>{});console.error('FAIL',name,e.message);}save();}
async function openLive(){await go('/live');await page.waitForSelector('[data-live-clearing]');await click(/Open Fireside/i);await page.waitForSelector('dialog[open]');await textWait(event.title);}

async function audit(label){
 const rows=await page.evaluate(()=>{
  function rgba(s){return(s.match(/[\d.]+/g)||[]).map(Number);}
  function blend(a,b){const alpha=a[3]??1;return a.slice(0,3).map((v,i)=>v*alpha+b[i]*(1-alpha)).concat(1);}
  function lum(c){return c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
  const root=document.querySelector('[data-circles-original]')||document.querySelector('[data-waypoints-book][open]')||document.querySelector('[data-fireside-original]')||document.querySelector('main');
  return [...root.querySelectorAll('*')].filter(e=>e.checkVisibility()&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&!['SCRIPT','STYLE','OPTION'].includes(e.tagName)).map(e=>{
   const cs=getComputedStyle(e);let chain=[],p=e;while(p){chain.unshift(getComputedStyle(p));p=p.parentElement;}let bg=[255,255,255,1];for(const c of chain)bg=blend(rgba(c.backgroundColor),bg);const fg=blend(rgba(cs.color),bg),ls=[lum(fg),lum(bg)].sort((a,b)=>b-a),ratio=(ls[0]+.05)/(ls[1]+.05),large=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&parseFloat(cs.fontWeight)>=700);
   return {text:e.textContent.trim().slice(0,95),tag:e.tagName,cls:e.className,color:cs.color,background:bg.slice(0,3),ratio:+ratio.toFixed(2),minimum:large?3:4.5,disabled:!!e.closest(':disabled'),gradient:chain.some(c=>c.backgroundImage!=='none')};
  });
 });
 const failures=rows.filter(r=>r.ratio<r.minimum&&!r.disabled);report.contrast??=[];report.contrast.push({label,rows,failures});
 console.log(label,'text samples',rows.length,'contrast failures',failures.length);if(failures.length)console.log(JSON.stringify(failures));
 if(process.env.CONTRAST_ENFORCE==='1')assert.equal(failures.length,0,'Text contrast failures '+label);
}
try{
 for(const width of [390,1366])await test('circle-contrast-'+width,async()=>{
  reset();await newPage(width);await go('/camp-circle');await click(/Open Camp Circles/i);await textWait('Circle Leadership is active.');await textWait('Subscription status');await textWait('Next billing date:');await audit('landing-'+width);await page.$eval('.account-subscription-status',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot(width+'-circle-subscription');
  await go('/camp-circle/my-circles');await textWait(plan.name);await click(new RegExp(plan.name));await textWait('Current section');await textWait('Subscription status');await audit('management-'+width);await page.$eval('.account-subscription-status',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot(width+'-circle-management-subscription');
  await click(/^Plan or manage a Circle$/i);await click(/^Start another Circle$/i);await page.waitForSelector('#plan-name');await textWait('Next billing date:');await audit('creation-'+width);await page.$eval('#start-circle',e=>e.scrollIntoView({block:'start',behavior:'instant'}));await shot(width+'-circle-creation');await type('#plan-name','Isolated Contrast Circle');await click(/^Continue$/i,'.circle-setup');await page.waitForSelector('#plan-date');await audit('schedule-'+width);await page.$eval('.circle-finish-summary',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot(width+'-circle-schedule');
 });
 for(const width of [390,1366])await test('related-routes-contrast-'+width,async()=>{reset();await newPage(width);await go('/waypoints');await click(/Open Waypoints/i);await page.waitForSelector('[data-waypoints-book][open]');await page.waitForSelector('[data-waypoint-id]');await audit('waypoints-'+width);await shot(width+'-waypoints');await openLive();await audit('live-'+width);await shot(width+'-live');await go('/fireside');await click(/Take a place by the fire/i);await page.waitForSelector('.fireside-page-hero');await audit('fireside-'+width);await shot(width+'-fireside');});
}finally{report.finished=new Date().toISOString();delete report.current;report.status=report.results.every(x=>x.status==='PASS')&&report.errors.length===0?'PASS':'FAIL';save();await browser.close();if(report.status!=='PASS')process.exitCode=1;console.log(JSON.stringify({status:report.status,results:report.results.length,out}));}
