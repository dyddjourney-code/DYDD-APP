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
const output=process.env.WR_OUT||'/home/openclaw/.openclaw/workspace/outputs/sandbox2-walkthrough-corrections-20261209/reader-final';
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

 const lum=c=>{const a=c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return a[0]*.2126+a[1]*.7152+a[2]*.0722};
 for(const c of current.filter(c=>!process.env.WR_TRAILS||process.env.WR_TRAILS.split(',').includes(c.slug))){
 activeCourse=c;
 const lesson=c.modules[0].lessons[0];
 for(const width of (process.env.WR_WIDTHS||'1280,1920,768,390,320').split(',').map(Number)){
 await page.setViewport({width,height:width<700?844:1080,isMobile:width<700,hasTouch:width<700});
 let response=await page.goto(base+c.route+'?lesson='+encodeURIComponent(lesson.slug),{waitUntil:'domcontentloaded',timeout:90000});
 if(!response||response.status()>=500){await new Promise(r=>setTimeout(r,1500));response=await page.reload({waitUntil:'domcontentloaded',timeout:90000})}
 if(!response||response.status()>=400)throw Error('Dev server HTTP '+(response?.status()??'no response')+' '+c.route+'; see captured page errors');
 await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=="hidden"&&!e.disabled&&/^(Continue with|Start)/i.test(e.textContent.trim())}),{timeout:45000});
 for(const b of await page.$$('button')){if(await b.evaluate(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=="hidden"&&!e.disabled&&/^(Continue with|Start)/i.test(e.textContent.trim())})){await b.evaluate(e=>e.scrollIntoView({block:'center'}));await b.click();break}}
 await page.waitForSelector('.journey-active-lesson h2',{visible:true});
 await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.journey-active-lesson img')].map(async e=>{e.loading='eager';try{await e.decode()}catch{}}))});
 const measurements=await page.evaluate(()=>{
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
 const details=s=>[...document.querySelectorAll('.journey-active-lesson '+s)].map(e=>{const t=getComputedStyle(e);return {tag:e.tagName,cls:e.className,text:e.textContent.slice(0,100),rect:rect(e),color:t.color,bg:t.backgroundColor,border:t.border,display:t.display,float:t.cssFloat}});
 return {title:document.querySelector('.journey-active-lesson h2').textContent,overflow:document.documentElement.scrollWidth>innerWidth,docWidth:document.documentElement.scrollWidth,viewport:innerWidth,focus:details('.journey-active-focus>span'),portraits:details('.companion-audio-portraits img'),reflection:details('.journey-active-workbook,.designid-lesson-reflections,.assessment-teaching-card>.reflection-answer'),images:[...document.querySelectorAll('.journey-active-lesson img')].map(e=>({src:e.currentSrc,alt:e.alt,loaded:e.complete&&e.naturalWidth>0,natural:[e.naturalWidth,e.naturalHeight],rect:rect(e)})),figures:details('.assessment-lesson-image,.journey-lesson-image,.lesson-body-image,.designid-welcome-artwork'),body:details('.assessment-lesson-content'),prose:details('.lesson-source>p'),source:details('.lesson-source')};
 });
 if(process.env.WR_AUDIO&&width===Number((process.env.WR_WIDTHS||'1280,1920,768,390,320').split(',')[0])&&await page.$('.journey-active-lesson audio')){
  await page.$eval('.journey-active-lesson audio',async e=>{await e.play()});await new Promise(r=>setTimeout(r,1200));measurements.audioPlayback=await page.$eval('.journey-active-lesson audio',e=>{const result={src:e.currentSrc,time:e.currentTime,readyState:e.readyState,error:e.error?.code||null};e.pause();return result});assert(measurements.audioPlayback.time>.5&&!measurements.audioPlayback.error,'Original companion audio actually advances');
 }
 measurements.focus.forEach(x=>x.contrast=(Math.max(lum(x.color),lum(x.bg))+.05)/(Math.min(lum(x.color),lum(x.bg))+.05));
 await page.$eval('.journey-active-lesson',e=>e.scrollIntoView({block:'start'}));
 await page.screenshot({path:out+'/'+width+'-'+c.slug+'-top.png'});
 const reflection=await page.$('.journey-active-workbook,.designid-lesson-reflections,.assessment-teaching-card>.reflection-answer');
 if(reflection){await reflection.evaluate(e=>e.scrollIntoView({block:'start'}));await page.screenshot({path:out+'/'+width+'-'+c.slug+'-reflection.png'})}
 const figure=await page.$('.journey-active-lesson .assessment-lesson-image,.journey-active-lesson .journey-lesson-image,.journey-active-lesson .designid-welcome-artwork');
 if(figure){await figure.evaluate(e=>e.scrollIntoView({block:'center'}));await page.screenshot({path:out+'/'+width+'-'+c.slug+'-art.png'})}
 results.push({course:c.slug,width,lesson:lesson.slug,...measurements});fs.writeFileSync(out+'/qa.json',JSON.stringify(summary,null,2));console.log('QA',c.slug,width,'overflow',measurements.overflow,'images',measurements.images.length,'focus contrast',measurements.focus[0]?.contrast);
 }
 }
 assert.equal(results.length, current.filter(c=>!process.env.WR_TRAILS||process.env.WR_TRAILS.split(',').includes(c.slug)).length*(process.env.WR_WIDTHS||'1280,1920,768,390,320').split(',').length);assert(results.every(r=>!r.overflow&&r.images.every(i=>i.loaded)&&r.focus.every(f=>f.contrast>=4.5)));assert.deepEqual(errors,[]);summary.status='PASS';
}catch(e){summary.status='BLOCKED';summary.message=e.stack;if(page)await page.screenshot({path:out+'/failure.png'}).catch(()=>{});console.error(e.message)}
finally{fs.writeFileSync(out+'/qa.json',JSON.stringify(summary,null,2));await browser.close()}
