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
let p,fixture='owner';const assetCache=new Map();
function progress(){return {completed:[...slugs],awards:[],legacyComplete:true,complete:true,signedIn:true,reviewAllLessons:fixture.startsWith('owner'),completionAllowed:!fixture.startsWith('owner'),journeyAssessmentRequired:true,journeyAssessmentComplete:fixture==='completed'||fixture==='owner',journeyAssessmentLessonSlug:gate};}
async function button(text){const h=await p.evaluateHandle(t=>[...document.querySelectorAll('button')].find(e=>e.getBoundingClientRect().width&&!e.disabled&&(typeof t==='string'?e.textContent.trim()===t:false)),text);assert(h.asElement(),'Visible enabled button '+text);return h.asElement();}
async function click(h){await h.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await h.click();}
async function shot(name){await p.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:87});}
async function goto(slug,width=1280){
 await p.goto('about:blank');await p.setViewport({width,height:width<700?844:1000,isMobile:width<700,hasTouch:width<700});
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
  if(!['GET','HEAD'].includes(method)||u.pathname.includes('course-progress')||u.pathname.startsWith('/api/course-reflections')){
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
 // Every changed source image at desktop and phone; selected lessons additionally cover all five source-faithful widths.
 if(process.env.JOURNEY_CRITICAL_ONLY!=='1')for(const width of [1920,1280,768,390,320]){
  const selected=[later,'story-pauls-testimony-38','desire-aligning-desire-with-purpose-49'];
  for(const slug of ([1280,390].includes(width)?Object.keys(manifest):selected)){
   fixture='owner';await goto(slug,width);await reader();
   const m=manifest[slug],u=units.find(u=>u.slug===slug);
   const info=await p.evaluate(()=>{const e=document.querySelector('.journey-active-lesson'),b=e.getBoundingClientRect(),bg=document.querySelector('[class*="readerScene"]');return {title:e.querySelector('h2')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+1,center:b.x+b.width/2,width:b.width,viewport:innerWidth,images:[...e.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0})),background:bg?{image:getComputedStyle(bg).backgroundImage,filter:getComputedStyle(bg).filter,backdrop:getComputedStyle(bg).backdropFilter}:null};});
   assert.equal(info.title,u.title,'Exact selected lesson '+slug);assert(!info.overflow,'No horizontal page overflow '+slug+' '+width);
   assert(info.images.some(i=>i.src===m.image&&i.loaded),'Exact manifest image loaded '+slug);
   assert(info.images.every(i=>i.loaded),'All reader images loaded '+slug);
   assert(info.background&&info.background.image!=='none','Authentic selected scene behind reader');
   assert(/blur\([1-9]/.test(info.background.filter+' '+info.background.backdrop),'Authentic scene is blurred behind reader: '+JSON.stringify(info.background));
   assert(Math.abs(info.center-width/2)<4,'Reader centered');
   if(selected.includes(slug)){
    await p.$eval('.journey-active-lesson',e=>e.scrollIntoView({block:'start',behavior:'instant'}));await shot(width+'-'+slug);
    if(slug==='story-pauls-testimony-38')for(const label of ['First','Second','Third','Fourth','Fifth']){
     const h=await p.evaluateHandle(t=>[...document.querySelectorAll('.journey-active-lesson h3,.journey-active-lesson h4')].find(e=>e.textContent.trim()===t),label);
     assert(h.asElement(),'Paul labeled section '+label);await h.asElement().evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await shot(width+'-paul-'+label.toLowerCase());
    }
   }
   if([1280,390].includes(width)){await p.$eval('.journey-lesson-image',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot(width+'-'+slug+'-image');}
   report.results.push({test:'source-image',slug,testViewport:width,...info,status:'PASS'});save();
  }
 }
 // Separate topographic Map and accordion Course Outline at desktop and phone.
 for(const width of [1280,390]){
 await goto(later,width);await reader();await click(await button('Map'));await p.waitForSelector('dialog[open]');
 assert(await p.$('dialog[open] image[href*="journey-contour-map"]'),'Topo Map artwork');assert.equal(await p.$('dialog[open] .journey-module-accordion'),null);
 await shot(width+'-journey-topographic-map');await p.keyboard.press('Escape');await outline();
 assert(await p.$('nav[aria-label="Journey Course Outline"] .journey-module-accordion'),'Outline module accordion');
 assert.equal(await p.$('nav[aria-label="Journey Course Outline"] image[href*="contour-map"]'),null);await shot(width+'-journey-course-outline');await p.keyboard.press('Escape');
 report.results.push({test:'map-versus-outline',width,status:'PASS'});
 }
 await goto('welcome-and-orientation-course-resources-5');await reader();
 const book=await p.$eval('.journey-active-lesson a[href*="/dp/B0GJ733WX2"]',e=>({href:e.href,target:e.target,rel:e.rel,text:e.textContent}));
 assert.equal(new URL(book.href).pathname.split('/dp/')[1],'B0GJ733WX2');assert.equal(book.target,'_blank');assert(book.rel.split(/\s+/).includes('noopener'));report.results.push({test:'resources-book',...book,status:'PASS'});
 // Genuine saved owner score projection, never browser-injected score rows.
 for(const width of [1280,390]){
  await goto(lens,width);await reader();await p.waitForSelector('[data-saved-designid-doughnut]',{timeout:30000});
  const saved=await p.evaluate(()=>({colors:[...document.querySelectorAll('[data-saved-designid-doughnut] circle')].map(e=>e.getAttribute('stroke')),rows:[...document.querySelectorAll('.journey-designid-capacities [data-reflection]')].map(e=>({name:e.dataset.reflection,value:e.querySelector('dd')?.textContent})),label:document.querySelector('[data-saved-designid-doughnut]').getAttribute('aria-label')}));
  assert.deepEqual(saved.colors,['#D4A451','#647C9B','#739D5E','#5A496B']);assert.equal(saved.rows.length,4);assert(saved.rows.every(r=>/\d/.test(r.value)),'Saved score rows numeric');
  await p.$eval('[data-saved-designid-doughnut]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot(width+'-saved-designid-lens');report.results.push({test:'saved-owner-lens',width,...saved,status:'PASS'});
  await goto(gate,width);await reader();const contrast=await p.$eval('[aria-label="DesignID assessment step"]',e=>{let bg='rgb(255, 255, 255)';for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor,a=c.match(/[\d.]+/g)||[];if(a.length===3||a.length===4&&Number(a[3])>0){bg=c;break;}}const fg=getComputedStyle(e.querySelector('p')).color;const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}),lum=s=>rgb(s).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0),a=lum(bg),b=lum(fg);return {bg,fg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}});assert(contrast.ratio>=4.5,'Assessment classroom explanation has readable contrast: '+JSON.stringify(contrast));await p.$eval('[aria-label="DesignID assessment step"]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot(width+'-journey-assessment-step');const cta=await p.$('.journey-active-lesson a[href="/courses/arrival/designid?from=journey"]');assert(cta,'Journey assessment classroom CTA');await click(cta);
  await p.waitForSelector('[data-classroom-book="designid"]',{visible:true,timeout:45000});assert(new URL(p.url()).pathname==='/courses/arrival/designid');assert.equal(await p.$('[aria-label="designid assessment cover"]'),null,'Journey entry is authentic classroom, not generic assessment desk');
  await shot(width+'-authentic-designid-classroom');await click(await button('Start assessment'));await p.waitForSelector('iframe[data-trail-assessment]');
  const src=await p.$eval('iframe[data-trail-assessment]',e=>e.src);assert.equal(new URL(src).pathname,'/designid');await shot(width+'-assessment-isolated-iframe');report.results.push({test:'assessment-classroom-native-start',width,iframePath:new URL(src).pathname,status:'PASS'});
 }
 // Missing score must overrule complete legacy checklists, direct URLs, local position, outline and Next.
 for(const width of [1280,390]){
 fixture='missing';await goto(later,width);await reader();assert.equal((await active()).title,units.find(u=>u.slug===gate).title,'Direct later URL falls back to assessment boundary');
 await p.evaluate(s=>localStorage.setItem('dydd-journey-position',s),later);await goto(null,width);await reader();const restoredTitle=(await active()).title,restored=units.find(u=>u.title===restoredTitle);assert(restored&&slugs.indexOf(restored.slug)<=slugs.indexOf(gate),'Stored later position cannot bypass gate');await goto(gate,width);await reader();
 await outline();await p.evaluate(()=>{for(const b of document.querySelectorAll('.journey-module-toggle[aria-expanded="false"]'))b.click()});await p.waitForFunction(()=>document.querySelectorAll('.journey-module-toggle[aria-expanded="false"]').length===0);await p.evaluate(()=>{for(const b of document.querySelectorAll('.journey-section-toggle[aria-expanded="false"]'))b.click()});await p.waitForFunction(t=>[...document.querySelectorAll('nav[aria-label="Journey Course Outline"] li button strong')].some(e=>e.textContent.trim()===t),{},units.find(u=>u.slug===later).title);const locked=await p.evaluate(t=>[...document.querySelectorAll('nav[aria-label="Journey Course Outline"] li button')].find(e=>e.querySelector('strong')?.textContent.trim()===t)?.disabled,units.find(u=>u.slug===later).title);assert.equal(locked,true,'Later outline lesson disabled');await p.keyboard.press('Escape');
 const next=await p.$('.course-completion-controls button');assert(next);assert.equal(await next.evaluate(e=>e.disabled),true,'Next locked without saved score despite all-completed legacy');await shot(width+'-gate-missing-score');report.results.push({test:'missing-score-legacy-direct-localstorage-outline-next',width,status:'PASS'});
 }
 fixture='completed';await goto(later);await reader();assert.equal((await active()).title,units.find(u=>u.slug===later).title,'Completed score permits legacy revisit');report.results.push({test:'completed-score-legacy-revisit',status:'PASS'});
 fixture='owner';await goto(gate); // Explicit owner no-score fixture, read-only Next review remains allowed.

 // Switch to independent named case rather than relying on SSR owner result.
 fixture='owner-no-score';await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>!e.disabled&&/^Continue with/.test(e.textContent.trim())),{timeout:45000});await reader();
 const review=await p.evaluateHandle(()=>[...document.querySelectorAll('.course-completion-controls button')].find(e=>/^Next for review:/.test(e.textContent.trim())));
 assert(review.asElement(),'Owner no-score has read-only Next for review');await click(review.asElement());await p.waitForFunction(title=>document.querySelector('.journey-active-lesson h2')?.textContent!==title,{},units.find(u=>u.slug===gate).title);
 report.results.push({test:'owner-no-score-readonly-next',status:'PASS'});
 assert.deepEqual(report.errors,[],'No browser runtime errors');report.status='PASS';
}catch(e){report.status='FAIL';report.error=e.stack;process.exitCode=1;if(p)await shot('failure').catch(()=>{});}finally{report.finished=new Date().toISOString();save();await browser.close();console.log(JSON.stringify({status:report.status,checks:report.results.length,report:path.join(out,'qa.json'),error:report.error}));}
