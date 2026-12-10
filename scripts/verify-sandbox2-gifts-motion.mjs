/** Sandbox2 course scene, book, map and ending native regression; learner transports isolated.
 * TW_BASE=http://localhost:3158 node scripts/verify-trail-world-20261209.mjs --browser
 * TW_BASE=https://dydd-online-school-sandbox-2.vercel.app ... --browser
 * Never submits assessments; every non-GET browser request and progress GET is stubbed.
 */


import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
const root=process.cwd(), evidence=path.join(root,'docs/evidence/trail-world-20261209');
const output=process.env.WR_OUT||'/home/openclaw/.openclaw/workspace/outputs/sandbox2-gifts-refinements-20261210/local';
fs.mkdirSync(evidence,{recursive:true});fs.mkdirSync(output,{recursive:true});
const hash=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const baselineRef=process.env.TW_BASELINE||'3f579ae853526539ac19d2015f26edf369bcd420';
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:24*1024*1024,stdio:['ignore','pipe','pipe']});
function loader(baseline=false){const cache=new Map();return function load(file){file=file.replaceAll('\\','/');if(cache.has(file))return cache.get(file);const mod={exports:{}};cache.set(file,mod.exports);const src=baseline?git('show',baselineRef+':'+file):fs.readFileSync(file,'utf8');const code=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText;
const req=n=>{if(n==='server-only')return {};if(n.startsWith('.')||n.startsWith('@/')){const target=n.startsWith('@/')?n.slice(2):path.posix.normalize(path.posix.join(path.posix.dirname(file),n));for(const ext of ['', '.ts','.tsx','.json']){const f=target+ext;let exists=baseline?false:fs.existsSync(f);if(baseline)try{git('cat-file','-e',baselineRef+':'+f);exists=true}catch{}if(exists){if(f.endsWith('.json'))return JSON.parse(baseline?git('show',baselineRef+':'+f):fs.readFileSync(f,'utf8'));return load(f)}}throw Error('Unresolved '+target)}return require(n)};
new Function('require','module','exports',code)(req,mod,mod.exports);cache.set(file,mod.exports);return mod.exports}}
const definitions=[
 ['journey','/journey','lib/journey/dydd-course-outline.ts','dyddMainCourseOutline',8],
 ['designid-foundations','/courses/designid-foundations','lib/courses/designid-foundations.ts','designIdCourse',9],
 ['designpd-alignment','/courses/designpd-alignment','lib/courses/designpd-alignment.ts','designPdCourse',8],
 ['spiritual-gifts-service','/courses/spiritual-gifts-service','lib/courses/spiritual-gifts-service.ts','spiritualGiftsCourse',6],
 ['fruitlife-360-formation','/courses/fruitlife-360-formation','lib/courses/fruitlife-360-formation.ts','fruitLife360Course',5],
];
function inventory(baseline){const load=loader(baseline);return definitions.map(([slug,route,file,key,sceneCount])=>{const value=load(file)[key],modules=Array.isArray(value)?value:value.modules;return {slug,route,file,sceneCount,moduleCount:modules.length,modules:modules.map(m=>({slug:m.slug,title:m.title,lessons:(m.units||m.lessons).map(l=>({slug:l.slug,title:l.title,hash:hash(l),data:l}))}))}})}
const baseline=inventory(true),current=inventory(false);
const preservation=baseline.map((b,i)=>{const c=current[i],before=b.modules.flatMap(m=>m.lessons),after=c.modules.flatMap(m=>m.lessons);return {trail:b.slug,modules:b.moduleCount,lessons:before.length,sceneCount:c.sceneCount,stableOrder:JSON.stringify(before.map(l=>l.slug))===JSON.stringify(after.map(l=>l.slug)),changed:before.filter((l,j)=>l.hash!==after[j]?.hash).map(l=>l.slug),baselineHash:hash(b.modules),workingHash:hash(c.modules)}});
const protectedFiles=git('ls-tree','-r','--name-only',baselineRef,'lib/courses','lib/journey','lib/reflections').trim().split('\n').filter(Boolean).map(file=>({file,baseline:hash(git('show',baselineRef+':'+file)),working:fs.existsSync(file)?hash(fs.readFileSync(file,'utf8')):null}));
const protectedMediaPaths=['public/audio','public/brand/fruitful-life-360','public/brand/spiritual-gifts-mobile','public/brand/spiritual-gifts-approved'];
const protectedMedia={paths:protectedMediaPaths,changed:git('diff','--name-only',baselineRef,'--',...protectedMediaPaths).trim().split('\n').filter(Boolean)};assert.equal(protectedMedia.changed.length,0,'Original audio/approved scene assets changed');
const staticReport={protectedMedia,baselineRef,head:git('rev-parse','HEAD').trim(),capturedAt:new Date().toISOString(),preservation,protectedFiles,totalLessons:preservation.reduce((n,t)=>n+t.lessons,0),totalScenes:36,status:preservation.every(t=>t.stableOrder&&!t.changed.length)&&protectedFiles.every(f=>f.baseline===f.working)?'PASS':'FAIL'};
if(false){
fs.writeFileSync(evidence+'/preservation.json',JSON.stringify(staticReport,null,2));
fs.writeFileSync(evidence+'/baseline-inventory.json',JSON.stringify(baseline,null,2));
fs.writeFileSync(evidence+'/working-inventory.json',JSON.stringify(current,null,2));
}
fs.writeFileSync(output+'/preservation-current.json',JSON.stringify(staticReport,null,2));
assert.equal(current[1].moduleCount,3);assert.equal(current[1].modules.flatMap(m=>m.lessons).length,13);
assert.equal(staticReport.status,'PASS','Authored source changed: inspect preservation.json');
console.log('Static preservation PASS:',staticReport.totalLessons,'lessons; 36 scenes; DesignID 13 lessons / 3 modules.');

const base=process.env.TW_BASE||'http://localhost:3158';
assert(['http://localhost:3158','http://localhost:3000','https://dydd-online-school-sandbox-2.vercel.app'].includes(base),'Sandbox2/local only');
const out=output;fs.mkdirSync(out,{recursive:true});
const {default:puppeteer}=await import('puppeteer-core'),{default:chromium}=await import('@sparticuz/chromium');
const args=chromium.args.filter(x=>x!=='--single-process');let proxy;
if(process.env.HTTPS_PROXY){proxy=new URL(process.env.HTTPS_PROXY);args.push('--proxy-server='+proxy.origin,'--proxy-bypass-list=localhost;127.0.0.1','--ignore-certificate-errors')}
const browser=await puppeteer.launch({args,executablePath:await chromium.executablePath(),headless:true});
let page;const results=[],errors=[],blocked=[],progressGets=[],failedAssets=[];
const summary={base,head:staticReport.head,results,errors,blocked,progressGets,failedAssets,limits:'Native Chromium mouse/touch emulation, not physical Safari. Existing approved cookie only in signed-in modes; FK_ANON omits it. Labeled in-memory full-name fixture unless FK_REAL_PROFILE uses the actual existing profile GET and authenticated full_name. All progress/reflection GETs and non-GET requests are isolated to prevent legacy side effects. Server authorization is unchanged. No real learner writes or live-save certification.'};
try{
 const sessionPath='/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json';assert(fs.existsSync(sessionPath),'Approved cached owner session required; do not send login email');const jar=JSON.parse(fs.readFileSync(sessionPath)).cookies;assert(jar?.length,'Cached owner cookie jar is empty');
 if(!process.env.FK_ANON)await browser.setCookie(...jar.map(c=>({name:c.name,value:c.value,url:base,path:'/',httpOnly:true,secure:base.startsWith('https'),sameSite:'Lax'})));
 page=await browser.newPage();await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);if(proxy?.username)await page.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&['image','media'].includes(r.request().resourceType()))failedAssets.push({url:r.url(),status:r.status()})});
 await page.setRequestInterception(true);
 const originalImageBytes=new Map();
 const reflectionCatalog=loader(false)('lib/reflections/catalog.ts');
 page.on('request',async r=>{const u=new URL(r.url()),method=r.method();if(r.headers()['next-router-prefetch']==='1'||r.headers().purpose==='prefetch')return r.respond({status:204,body:''});if(method!=='GET'){blocked.push({path:u.pathname,method,course:activeCourse.slug});const body=u.pathname.includes('course-progress')?JSON.stringify({completed:activeCourse.modules.flatMap(m=>m.lessons.map(l=>l.slug)),awards:[],complete:true,signedIn:true,reviewAllLessons:true,assessmentRequired:true,assessmentComplete:true}):'{}';return r.respond({status:200,contentType:'application/json',body})}if(r.resourceType()==='image'&&['images.squarespace-cdn.com','quickchart.io'].includes(u.hostname)){if(!originalImageBytes.has(r.url()))originalImageBytes.set(r.url(),fetch(r.url(),{signal:AbortSignal.timeout(25000)}).then(async response=>{if(!response.ok)throw Error('Original authored image fetch '+response.status);return {type:response.headers.get('content-type')||'image/jpeg',body:Buffer.from(await response.arrayBuffer())}}));const original=await originalImageBytes.get(r.url());return r.respond({status:200,contentType:original.type,body:original.body})}if(u.pathname==='/api/profile'&&!process.env.FK_REAL_PROFILE)return r.respond({status:process.env.FK_ANON?401:200,contentType:'application/json',body:JSON.stringify(process.env.FK_ANON?{error:'Sign in'}:{profile:{display_name:'Signed-in Full Name Fixture'}})});if(u.pathname==='/api/course-reflections'){const slug=u.searchParams.get('courseSlug')||'discover-your-divine-design';const questions=reflectionCatalog.getReflectionExperience(slug)?.questions||[];return r.respond({status:200,contentType:'application/json',body:JSON.stringify({signedIn:true,rounds:[{id:'00000000-0000-4000-8000-000000000138',course_slug:slug,last_lesson_slug:null,questions,assessment_snapshot_id:null,assessment_label:null,source:'read-only-browser-fixture',started_at:'2026-12-09T00:00:00Z',updated_at:'2026-12-09T00:00:00Z'}],entries:[],reports:[],journeyReports:[],canStart:true})})}if(u.pathname==='/api/course-reflections/discussion')return r.respond({status:200,contentType:'application/json',body:JSON.stringify({reminders:[]})});if(u.pathname.includes('course-progress')){progressGets.push(u.pathname+u.search);const slug=u.searchParams.get('course')||u.searchParams.get('courseSlug')||u.searchParams.get('course_slug');const c=current.find(c=>c.slug===slug)||activeCourse;const completed=c.modules.flatMap(m=>m.lessons.map(l=>l.slug));return r.respond({status:200,contentType:'application/json',body:JSON.stringify({completed,awards:[],complete:true,legacyComplete:false,signedIn:true,reviewAllLessons:true,assessmentRequired:true,assessmentComplete:true,gifts:[]})})}return r.continue()});
 let activeCourse=current[0];



 const native=async e=>{await e.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));const r=await e.evaluate(e=>{const target=e.matches('g[role="button"]')?e.querySelector('circle')||e:e;const b=target.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}});assert(r.w&&r.h,'Native target box');if(page.viewport().hasTouch)await page.touchscreen.tap(r.x+r.w/2,r.y+r.h/2);else await page.mouse.click(r.x+r.w/2,r.y+r.h/2);};
 const button=async text=>{const h=await page.evaluateHandle(t=>[...document.querySelectorAll('button')].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&!e.disabled&&e.textContent.trim()===t}),text);const b=h.asElement();assert(b,'Missing native button '+text);await native(b);};
 const ready=async()=>{await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>e.textContent.trim()==='Map'&&!e.disabled),{timeout:35000});await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>!i.loading||i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))});};
 const arrival=async()=>{await page.waitForFunction(()=>{const a=document.querySelector('.sg-immersive-environment'),j=document.querySelector('[data-journey-reader-open]'),d=document.querySelector('[data-designid-stop]');return a?.dataset.sceneState==='arrival'||j?.dataset.journeyReaderOpen==='false'||d?.dataset.readerOpen==='false'},{timeout:30000});await new Promise(r=>setTimeout(r,550));};
 const enter=async()=>{const b=await page.$('.sg-workbook-toggle,[class*=arrivalCopy] button,[class*=continueButton]');assert(b);await native(b);await page.waitForSelector('.journey-active-lesson h2',{visible:true,timeout:30000});};

 activeCourse=current.find(c=>c.slug==='spiritual-gifts-service');await page.setViewport({width:1366,height:900});
 for(const i of [2,4]){await page.goto(base+activeCourse.route+'?lesson='+activeCourse.modules[i].lessons[0].slug,{waitUntil:'domcontentloaded',timeout:90000});await ready();await arrival();
  if(i===2){const up=await page.$('[aria-label="Explore upper part of scene"]');for(let n=0;n<3&&up&&!(await up.evaluate(e=>e.disabled));n++)await native(up);}
  const selectors=['[class*=hangingVine]','g[class*=ant]','[class*=fireSmoke]','[class*=ember]'];
  const frame=()=>page.evaluate(selectors=>selectors.flatMap(s=>[...document.querySelectorAll(s)].map(e=>{const c=getComputedStyle(e);return {selector:s,transform:c.transform,opacity:c.opacity,animation:c.animationName,display:c.display}})),selectors);
  const first=await frame();await page.screenshot({path:out+'/motion-'+(i+1)+'-a.jpg',type:'jpeg',quality:90});await new Promise(r=>setTimeout(r,1600));const second=await frame();await page.screenshot({path:out+'/motion-'+(i+1)+'-b.jpg',type:'jpeg',quality:90});
  assert(first.length&&JSON.stringify(first)!==JSON.stringify(second),'Visible scene animation state changes');const va=first.find(e=>e.selector===selectors[0]),vb=second.find(e=>e.selector===selectors[0]);assert(va.transform!==vb.transform,'Hanging vine visibly sways');
  if(i===2)assert(first.some((e,n)=>e.selector===selectors[1]&&e.transform!==second[n].transform),'Ant positions change');
  if(i===4){assert(first.filter(e=>e.selector===selectors[3]).length===5);assert(first.some((e,n)=>e.selector===selectors[2]&&e.opacity!==second[n].opacity),'Smoke rises and fades');}
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);const reduced=await frame();assert(reduced.every(e=>e.animation==='none'),'Respects reduced motion');await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);results.push({module:i+1,first,second,reduced,status:'PASS'});console.log('PASS actual motion',i+1);
 }
 assert.deepEqual(errors,[]);summary.status='PASS';
}catch(e){summary.status='FAIL';summary.message=e.stack;if(page)await page.screenshot({path:out+'/failure.jpg',type:'jpeg'}).catch(()=>{});console.error(e.stack);process.exitCode=1}
finally{fs.writeFileSync(out+'/qa.json',JSON.stringify(summary,null,2));await browser.close()}
