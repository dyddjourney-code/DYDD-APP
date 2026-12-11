/** Read-only Journey December 10 QA. Run from repo root:
 * JOURNEY_BASE=http://localhost:3158 JOURNEY_OUT=outputs/journey-dec10-local node scripts/verify-journey-dec10-review.mjs
 * Repeat with the canonical hosted URL. No real browser progress/reflection requests or mutations escape.
 */
import path from 'node:path';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const require=createRequire(import.meta.url),ts=require('typescript'),cache=new Map();function load(f){if(cache.has(f))return cache.get(f);let m={exports:{}};cache.set(f,m.exports);const req=n=>{if(n==='server-only')return{};if(n.startsWith('@/')||n.startsWith('.')){let p=n.startsWith('@/')?n.slice(2):path.posix.join(path.posix.dirname(f),n);for(const x of['','.ts','.tsx','.json'])if(fs.existsSync(p+x)){return x==='.json'?JSON.parse(fs.readFileSync(p+x)):load(p+x)}throw Error(p)}return require(n)};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText)(req,m,m.exports);cache.set(f,m.exports);return m.exports}

const base=(process.env.JOURNEY_BASE||'http://localhost:3158').replace(/\/$/,''),out=process.env.JOURNEY_OUT;
assert(out,'Set JOURNEY_OUT');
assert(['http://localhost:3158','https://dydd-online-school-sandbox-2.vercel.app'].includes(base),'Only isolated local or canonical Sandbox2');
fs.mkdirSync(out,{recursive:true});
const manifest=JSON.parse(fs.readFileSync('content/journey/dec10-review-images.json','utf8'));
assert.equal(Object.keys(manifest).length,20);
const modules=load('lib/journey/dydd-course-outline.ts').dyddMainCourseOutline;
const units=modules.flatMap(m=>m.units),slugs=units.map(u=>u.slug);
const catalog=load('lib/reflections/catalog.ts');
const gate='identity-assessment-time-designid',lens='identity-the-designid-lens-what-is-in-the-report-19',later=Object.keys(manifest)[0];
for(const [slug,m] of Object.entries(manifest)){
 assert(slugs.includes(slug),'Stable manifest slug '+slug);
 assert.equal(createHash('sha256').update(fs.readFileSync('public'+m.image)).digest('hex'),m.sha256,'Exact downloaded source bytes '+slug);
}
const report={base,started:new Date().toISOString(),status:'RUNNING',results:[],errors:[],intercepted:[],limits:'Browser fixtures only for progress/reflections; genuine owner SSR saved snapshot reads. All non-GET/HEAD blocked, including OPTIONS. Assessment iframe replaced by inert HTML. No real learner writes or emails.'};
const save=()=>fs.writeFileSync(path.join(out,'qa.json'),JSON.stringify(report,null,2));
const proxy=process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const browser=await puppeteer.launch({headless:true,executablePath:await chromium.executablePath(),protocolTimeout:90000,args:[...chromium.args.filter(x=>x!=='--single-process'),...(proxy?['--proxy-server='+proxy.origin,'--proxy-bypass-list=localhost;127.0.0.1','--ignore-certificate-errors']:[])]});
const cookies=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json','utf8')).cookies;
await browser.setCookie(...cookies.map(c=>({name:c.name,value:c.value,domain:new URL(base).hostname,path:'/',secure:base.startsWith('https:')})));
const mobileWidths=[320,375,390,430,844];
let p,fixture='owner';const assetCache=new Map();
function progress(){return {completed:[...slugs],awards:[],legacyComplete:true,complete:true,signedIn:true,reviewAllLessons:fixture.startsWith('owner'),completionAllowed:!fixture.startsWith('owner'),journeyAssessmentRequired:true,journeyAssessmentComplete:fixture==='completed'||fixture==='owner',journeyAssessmentLessonSlug:gate};}
async function button(text){const h=await p.evaluateHandle(t=>[...document.querySelectorAll('button')].find(e=>e.getBoundingClientRect().width&&!e.disabled&&(typeof t==='string'?e.textContent.trim()===t:false)),text);assert(h.asElement(),'Visible enabled button '+text);return h.asElement();}
async function click(h){await h.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));if(p.viewport().hasTouch){const box=await h.boundingBox();assert(box);await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);}else await h.click();}
async function shot(name){await p.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:87});}
async function goto(slug,width=390){
 await p.goto('about:blank');await p.setViewport({width,height:width===844?390:844,isMobile:true,hasTouch:true});
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.goto(base+'/journey'+(slug?'?lesson='+encodeURIComponent(slug):''),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>!e.disabled&&/^Continue with/.test(e.textContent.trim())&&e.getBoundingClientRect().width),{timeout:60000});
}
async function reader(){const h=await p.evaluateHandle(()=>[...document.querySelectorAll('button')].find(e=>!e.disabled&&/^Continue with/.test(e.textContent.trim())&&e.getBoundingClientRect().width));await click(h.asElement());await p.waitForSelector('.journey-active-lesson h2',{visible:true,timeout:45000});await p.evaluate(async()=>{await document.fonts.ready;for(const i of document.querySelectorAll('.journey-active-lesson img')){i.loading='eager';await i.decode().catch(()=>{});}});}
async function active(){return p.$eval('.journey-active-lesson',e=>({id:e.id,title:e.querySelector('h2')?.textContent}));}
async function outline(){await click(await button('Course Outline'));await p.waitForSelector('nav[aria-label="Journey Course Outline"]:not([hidden])',{visible:true});}
try{
 p=await browser.newPage();if(proxy?.username)await p.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 p.on('pageerror',e=>report.errors.push(e.message));

 await p.setRequestInterception(true);
 p.on('request',async r=>{try{
  const u=new URL(r.url()),method=r.method();
  if(!['GET','HEAD'].includes(method)||u.pathname.includes('course-progress')||u.pathname.startsWith('/api/course-reflections')||u.pathname.includes('/metadata')){
   report.intercepted.push({method,path:u.pathname});
   const slug=u.searchParams.get('courseSlug')||'discover-your-divine-design',round={id:'00000000-0000-4000-8000-000000000138',course_slug:slug,last_lesson_slug:null,questions:catalog.getReflectionExperience(slug)?.questions||[],assessment_snapshot_id:null,assessment_label:null,source:'read-only-journey-dec10-fixture',started_at:'2026-12-10T00:00:00Z',updated_at:'2026-12-10T00:00:00Z'};
   const data=u.pathname.includes('course-progress')?progress():u.pathname.endsWith('/discussion')?{enabledQuestionIds:[],reminders:[]}:{signedIn:true,round,rounds:[round],entries:[],reports:[],journeyReports:[],canStart:true};
   return r.respond({status:200,contentType:'application/json',body:JSON.stringify(data)});
  }
  if(u.origin===base&&u.pathname==='/designid')return r.respond({status:200,contentType:'text/html',body:'<!doctype html><title>Read-only assessment iframe fixture</title><p>Assessment network isolated</p>'});
  if(u.hostname==='images.squarespace-cdn.com'){
   if(!assetCache.has(r.url()))assetCache.set(r.url(),fetch(r.url()).then(async q=>({status:q.status,contentType:q.headers.get('content-type')||'image/jpeg',body:Buffer.from(await q.arrayBuffer())})));
   return r.respond(await assetCache.get(r.url()));
  }
  return r.continue();
 }catch(e){report.errors.push('interception: '+e.message);if(!r.isInterceptResolutionHandled())await r.abort();}});
 for(const width of mobileWidths){
 fixture='owner';await goto(later,width);await reader();await click(await button('Map'));await p.waitForSelector('dialog[open]');
 const contrast=await p.$eval('dialog[open] header p',e=>{const d=e.closest('dialog'),fg=getComputedStyle(e).color,bg=getComputedStyle(d).backgroundColor,opacity=+getComputedStyle(e).opacity;const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}),lum=s=>rgb(s).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0),a=lum(bg),b=lum(fg),r=e.getBoundingClientRect(),c=d.getBoundingClientRect();return {text:e.textContent,fg,bg,opacity,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fits:r.left>=c.left&&r.right<=c.right};});
 assert(contrast.ratio>=4.5&&contrast.opacity===1,'Map progress label readable: '+JSON.stringify(contrast));assert(contrast.fits,'Map progress remains within paper');
 await shot(width+'-journey-map-readable-progress');await click(await p.$('[aria-label="Close Journey Map"]'));await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
 report.results.push({test:'actual-map-progress-contrast',width,...contrast,status:'PASS'});save();
 }
 assert.deepEqual(report.errors,[],'No browser runtime errors');report.status='PASS';
}catch(e){report.status='FAIL';report.error=e.stack;process.exitCode=1;if(p)await shot('failure').catch(()=>{});}finally{report.finished=new Date().toISOString();save();await browser.close();console.log(JSON.stringify({status:report.status,checks:report.results.length,report:path.join(out,'qa.json'),error:report.error}));}
