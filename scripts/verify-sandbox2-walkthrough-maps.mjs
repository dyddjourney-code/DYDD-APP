/** Read-only five-trail regression. Run --static first; --browser exercises final UI.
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
const output=process.env.WR_OUT||'/home/openclaw/.openclaw/workspace/outputs/sandbox2-walkthrough-corrections-20261209/maps-local';
fs.mkdirSync(evidence,{recursive:true});fs.mkdirSync(output,{recursive:true});
const hash=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const baselineRef=process.env.TW_BASELINE||'579c1c6c052779cb879a78ff64e242ea6df45850';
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
const summary={base,head:staticReport.head,results,errors,blocked,progressGets,failedAssets,limits:'Native Chromium mouse/touch emulation, cached approved owner auth only. Semantic/layout matrix uses reduced motion; normal live animation and exact stationary-bank pixel checks are separate motion receipts. No auth email, identity creation or explicit refresh calls; ordinary server auth middleware may renew this existing session. Original Squarespace/QuickChart images bridged through actual authenticated Node fetch because native environment proxy returned407; rendered bytes are original source, not fixtures. All non-GET requests stubbed; ALL course-progress and reflection GETs stubbed (legacy badge/metadata-recovery safety). Actual server access uses the approved owner identity, including its existing Sandbox2 owner-review privilege; course access alone is NOT proof of assessment completion. Separate report/audio receipts distinguish real completed-report bypass from missing Fruitful report state. All4 completed bypasses are additionally isolated unit-tested; no assessment submission. Static hashes preserve complete canonical lesson objects, companion/audio keys and reflection source files; browser source probes supplement, not replace, those hashes.'};
try{
 const sessionPath='/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json';assert(fs.existsSync(sessionPath),'Approved cached owner session required; do not send login email');const jar=JSON.parse(fs.readFileSync(sessionPath)).cookies;assert(jar?.length,'Cached owner cookie jar is empty');
 await browser.setCookie(...jar.map(c=>({name:c.name,value:c.value,url:base,path:'/',httpOnly:true,secure:base.startsWith('https'),sameSite:'Lax'})));
 page=await browser.newPage();await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);if(proxy?.username)await page.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&['image','media'].includes(r.request().resourceType()))failedAssets.push({url:r.url(),status:r.status()})});
 await page.setRequestInterception(true);
 const originalImageBytes=new Map();
 const reflectionCatalog=loader(false)('lib/reflections/catalog.ts');
 page.on('request',async r=>{const u=new URL(r.url()),method=r.method();if(r.headers()['next-router-prefetch']==='1'||r.headers().purpose==='prefetch')return r.respond({status:204,body:''});if(method!=='GET'){blocked.push({path:u.pathname,method,course:activeCourse.slug});const body=u.pathname.includes('course-progress')?JSON.stringify({completed:activeCourse.modules.flatMap(m=>m.lessons.map(l=>l.slug)),awards:[],complete:true,signedIn:true,reviewAllLessons:true,assessmentRequired:true,assessmentComplete:true}):'{}';return r.respond({status:200,contentType:'application/json',body})}if(r.resourceType()==='image'&&['images.squarespace-cdn.com','quickchart.io'].includes(u.hostname)){if(!originalImageBytes.has(r.url()))originalImageBytes.set(r.url(),fetch(r.url()).then(async response=>{if(!response.ok)throw Error('Original authored image fetch '+response.status);return {type:response.headers.get('content-type')||'image/jpeg',body:Buffer.from(await response.arrayBuffer())}}));const original=await originalImageBytes.get(r.url());return r.respond({status:200,contentType:original.type,body:original.body})}if(u.pathname==='/api/course-reflections'){const slug=u.searchParams.get('courseSlug')||'discover-your-divine-design';const questions=reflectionCatalog.getReflectionExperience(slug)?.questions||[];return r.respond({status:200,contentType:'application/json',body:JSON.stringify({signedIn:true,rounds:[{id:'00000000-0000-4000-8000-000000000138',course_slug:slug,last_lesson_slug:null,questions,assessment_snapshot_id:null,assessment_label:null,source:'read-only-browser-fixture',started_at:'2026-12-09T00:00:00Z',updated_at:'2026-12-09T00:00:00Z'}],entries:[],reports:[],journeyReports:[],canStart:true})})}if(u.pathname==='/api/course-reflections/discussion')return r.respond({status:200,contentType:'application/json',body:JSON.stringify({reminders:[]})});if(u.pathname.includes('course-progress')){progressGets.push(u.pathname+u.search);const slug=u.searchParams.get('course')||u.searchParams.get('courseSlug')||u.searchParams.get('course_slug');const c=current.find(c=>c.slug===slug)||activeCourse;const completed=c.modules.flatMap(m=>m.lessons.map(l=>l.slug));return r.respond({status:200,contentType:'application/json',body:JSON.stringify({completed,awards:[],complete:true,legacyComplete:false,signedIn:true,reviewAllLessons:true,assessmentRequired:true,assessmentComplete:true,gifts:[]})})}return r.continue()});
 let activeCourse=current[0];


 const native=async e=>{await e.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const r=await e.evaluate(e=>{const target=e.matches('g[role="button"]')?e.querySelector('circle')||e:e;const b=target.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}});assert(r&&r.width&&r.height,'Native target box');if(page.viewport().hasTouch)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await page.mouse.click(r.x+r.width/2,r.y+r.height/2);};
 const button=async text=>{for(const b of await page.$$('button'))if(await b.evaluate((e,t)=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&!e.disabled&&e.textContent.trim()===t},text)){await native(b);return}throw Error('Missing native button '+text)};
 const ids=[...fs.readFileSync('components/designid-course-navigator.tsx','utf8').matchAll(/\{ id: "([^"]+)"[^\n]+lessons: \[([^\]]+)\]/g)].map(m=>({id:m[1],first:[...m[2].matchAll(/"([^"]+)"/g)][0][1]}));
 for(const width of (process.env.WR_WIDTHS||'1280,390').split(',').map(Number))for(const c of current.filter(c=>!process.env.WR_TRAILS||process.env.WR_TRAILS.split(',').includes(c.slug))){activeCourse=c;await page.setViewport({width,height:width<700?844:900,isMobile:width<700,hasTouch:width<700});await page.goto(base+c.route+'?lesson='+c.modules[0].lessons[0].slug,{waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>e.textContent.trim()==='Map'&&!e.disabled),{timeout:30000});
  const count=c.sceneCount;
  for(let i=0;i<count;i++){
   await button('Map');await page.waitForSelector('svg[role="group"] g[role="button"]',{visible:true});const targets=await page.$$('svg[role="group"] g[role="button"]');assert.equal(targets.length,count,'Every actual terrain spot is interactive');
   if(i===0)await page.screenshot({path:out+'/'+width+'-'+c.slug+'-map.png'});
   await native(targets[i]);const expected=c.slug==='designid-foundations'?ids[i].id:String(i+1);
   await page.waitForFunction(expected=>{const j=document.querySelector('[data-journey-reader-open]'),d=document.querySelector('[data-designid-stop]'),a=document.querySelector('.sg-immersive-environment');return j?j.dataset.journeyReaderOpen==='false'&&document.querySelector('[data-journey-scene]')?.dataset.journeyScene===expected:d?d.dataset.readerOpen==='false'&&d.dataset.designidStop===expected:a?.dataset.sceneState==='arrival'&&a?.dataset.sceneModule===expected},{timeout:30000},expected);
   assert.equal(await page.$$('dialog[open],nav[aria-label="Journey curriculum"]:not([hidden])').then(a=>a.length),0,'Map closes after actual terrain selection');
   await page.evaluate(async()=>{await document.fonts.ready;const art=document.querySelector('.sg-scene-art,[data-journey-scene] img,[data-designid-stop] picture img');const url=art?.src||getComputedStyle(art).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];if(url){const image=new Image();image.src=url;await image.decode()}});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No page overflow');
   await page.screenshot({path:out+'/'+width+'-'+c.slug+'-spot-'+(i+1)+'.png'});results.push({width,course:c.slug,spot:i+1,expected,native:true,mapCloses:true,arrival:true});fs.writeFileSync(out+'/qa.json',JSON.stringify(summary,null,2));console.log('PASS native terrain',width,c.slug,i+1);
  }
 }
 assert.deepEqual(errors,[]);summary.status='PASS';
}catch(e){summary.status='FAIL';summary.message=e.stack;if(page)await page.screenshot({path:out+'/failure.png'}).catch(()=>{});console.error(e.stack);process.exitCode=1}
finally{fs.writeFileSync(out+'/qa.json',JSON.stringify(summary,null,2));await browser.close()}
