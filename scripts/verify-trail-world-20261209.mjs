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
const output='/home/openclaw/.openclaw/workspace/outputs/trail-world-20261209';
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
if(process.env.TW_WRITE_SOURCE_EVIDENCE!=='0'){
fs.writeFileSync(evidence+'/preservation.json',JSON.stringify(staticReport,null,2));
fs.writeFileSync(evidence+'/baseline-inventory.json',JSON.stringify(baseline,null,2));
fs.writeFileSync(evidence+'/working-inventory.json',JSON.stringify(current,null,2));
}
fs.writeFileSync(output+'/preservation-current.json',JSON.stringify(staticReport,null,2));
assert.equal(current[1].moduleCount,3);assert.equal(current[1].modules.flatMap(m=>m.lessons).length,13);
assert.equal(staticReport.status,'PASS','Authored source changed: inspect preservation.json');
console.log('Static preservation PASS:',staticReport.totalLessons,'lessons; 36 scenes; DesignID 13 lessons / 3 modules.');
if(!process.argv.includes('--browser'))process.exit(0);
const base=process.env.TW_BASE||'http://localhost:3158';
assert(['http://localhost:3158','http://localhost:3000','https://dydd-online-school-sandbox-2.vercel.app'].includes(base),'Sandbox2/local only');
const out=path.join(output,base.startsWith('https')?'hosted':'local',process.env.TW_NAV_ONLY?'navigation':'');fs.mkdirSync(out,{recursive:true});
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
 const click=async selector=>{await page.waitForSelector(selector,{visible:true});await page.$eval(selector,e=>e.scrollIntoView({block:'center',behavior:'instant'}));if(page.viewport().hasTouch)await page.tap(selector);else await page.click(selector)};
 // Select real, visible native buttons by text; never invoke React handlers or DOM .click().
 const button=async regex=>{const buttons=await page.$$('button');for(const b of buttons){const match=await b.evaluate((e,pattern)=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled&&new RegExp(pattern,'i').test(e.textContent.trim())},regex);if(match){await b.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));let p,hit;for(let attempt=0;attempt<7;attempt++){p=await b.boundingBox();hit=await b.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {matches:e===h||e.contains(h),rect:{x:r.x,y:r.y,w:r.width,h:r.height},hitTag:h?.tagName,hitClass:typeof h?.className==='string'?h.className:'svg',scroll:document.querySelector('.sg-immersive-environment')?.scrollTop,windowScroll:scrollY,ancestors:(()=>{const a=[];let n=e;for(let k=0;n&&k<9;k++,n=n.parentElement){const t=getComputedStyle(n),r=n.getBoundingClientRect();a.push({tag:n.tagName,cls:typeof n.className==='string'?n.className:'svg',y:r.y,h:r.height,top:n.scrollTop,sh:n.scrollHeight,ch:n.clientHeight,overflow:t.overflowY,position:t.position,flexShrink:t.flexShrink})}return a})()}});if(hit.matches)break;await page.mouse.move(page.viewport().width/2,page.viewport().height/2);await page.mouse.wheel({deltaY:Math.max(-900,Math.min(900,p.y+p.height/2-page.viewport().height/2))});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}assert(hit.matches,'Native button center occluded: '+regex+' '+JSON.stringify(hit));if(page.viewport().hasTouch)await page.touchscreen.tap(p.x+p.width/2,p.y+p.height/2);else await page.mouse.click(p.x+p.width/2,p.y+p.height/2);return}}throw Error('No enabled native button matching '+regex)};
 const state=()=>page.evaluate(()=>{const j=document.querySelector('[data-journey-reader-open]'),id=document.querySelector('[data-designid-stop]'),sg=document.querySelector('.sg-immersive-environment');return j?{reader:j.dataset.journeyReaderOpen==='true',scene:document.querySelector('[data-journey-scene]')?.dataset.journeyScene}:id?{reader:id.dataset.readerOpen==='true',scene:id.dataset.designidStop}:sg?{reader:sg.dataset.sceneState==='reader',scene:sg.dataset.sceneModule}:null});
 const waitArrival=async()=>{await page.waitForFunction(()=>{const j=document.querySelector('[data-journey-reader-open]'),id=document.querySelector('[data-designid-stop]'),sg=document.querySelector('.sg-immersive-environment');return j?j.dataset.journeyReaderOpen==='false':id?id.dataset.readerOpen==='false':sg?.dataset.sceneState==='arrival'},{timeout:30000});await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&/^(Continue with|Start)/i.test(e.textContent.trim())&&!e.disabled}))};
 const open=async(c,slug)=>{activeCourse=c;await page.goto(base+c.route+(slug?'?lesson='+encodeURIComponent(slug):''),{waitUntil:'domcontentloaded',timeout:90000});assert(!/\/(login|base-camp|courses\/arrival)\b/.test(new URL(page.url()).pathname),'Approved owner review must reach course for full-reader matrix, not auth/assessment gate: '+page.url());await waitArrival();if(process.env.TW_NAV_ONLY&&c.slug!=='journey')await page.waitForFunction(()=>[...document.querySelectorAll('.reflection-round-controls select')].some(e=>e.value==='00000000-0000-4000-8000-000000000138'));console.log('ARRIVED',c.slug,slug||'first')};
 const overflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal page overflow');
 const sceneArt=async()=>page.evaluate(async()=>{const candidates=[...document.querySelectorAll('.sg-scene-art,[data-designid-stop] img,[data-journey-scene] img')].filter(e=>e.getBoundingClientRect().width>0);if(!candidates.length)throw Error('Missing scene artwork');const found=[];for(const e of candidates){let src=e.currentSrc||e.src;if(!src){src=getComputedStyle(e).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1]}if(!src)continue;const img=new Image();img.src=src;await img.decode();found.push({src,width:img.naturalWidth,height:img.naturalHeight})}if(!found.length)throw Error('No decoded scene images');return found});
 const start=async()=>{await button('^(Continue with|Start)');await page.waitForFunction(()=>document.querySelector('[data-journey-reader-open="true"],[data-reader-open="true"],[data-scene-state="reader"]'));await page.waitForSelector('.journey-active-lesson h2',{visible:true})};
 const close=async()=>{await button('^Close( lesson| workbook| reader| ·|$)');await waitArrival()};
 const snap=async name=>page.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:85});
 // Extract scene membership from source manifest without importing client React modules.
 const idSource=fs.readFileSync('components/designid-course-navigator.tsx','utf8');const idStops=[...idSource.matchAll(/\{ id: "([^"]+)"[^\n]+lessons: \[([^\]]+)\]/g)].map(m=>({id:m[1],lessons:[...m[2].matchAll(/"([^"]+)"/g)].map(x=>x[1])}));assert.equal(idStops.length,9);
 for(const width of (process.env.TW_NAV_ONLY?[]:(process.env.TW_WIDTHS||'1920,1280,768,390,320').split(',').map(Number))){
  await page.setViewport({width,height:width<700?844:1080,isMobile:width<700,hasTouch:width<700});
  for(const c of current.filter(c=>!process.env.TW_TRAILS||process.env.TW_TRAILS.split(',').includes(c.slug))){const stops=c.slug==='designid-foundations'?idStops:c.modules.map((m,i)=>({id:String(i+1),lessons:m.lessons.map(l=>l.slug)}));assert.equal(stops.length,c.sceneCount);
   console.log('MAP CHECK',width,c.slug);await open(c,stops[0].lessons[0]);await button('^Map$');await page.waitForFunction(()=>!!document.querySelector('dialog[open],nav[aria-label="Journey curriculum"]:not([hidden])'));
   const mapSelector=c.slug==='journey'?'.journey-module-toggle':c.slug==='designid-foundations'?'dialog[open] ol[aria-label="Nine scene stops"] li button':'dialog[open] nav li button';await page.waitForFunction((s,n)=>document.querySelectorAll(s).length===n,{},mapSelector,c.sceneCount);await overflow();await snap(`${width}-${c.slug}-map`);
   // Every stop is selected through the actual map native button / phone tap.
   for(let i=0;i<stops.length;i++){
    if(i>0){await button('^Map$');await page.waitForSelector(mapSelector,{visible:true})}
    if(c.slug==='journey'&&i===0){await page.keyboard.press('Escape')}else if(c.slug==='journey'){
      // Journey module headers expand lessons. Select its first represented lesson natively.
      const moduleSel=`.journey-module-accordion>section:nth-child(${i+1})`;
      const expanded=await page.$eval(moduleSel+'>.journey-module-toggle',e=>e.getAttribute('aria-expanded'));
      if(expanded!=='true')await click(moduleSel+'>.journey-module-toggle');
      const sectionSel=moduleSel+' .journey-section-toggle';if(await page.$(sectionSel)){if(await page.$eval(sectionSel,e=>e.getAttribute('aria-expanded'))!=='true')await click(sectionSel)}
      await click(moduleSel+' ol li button');
    }else await click(`${mapSelector.replace(/ li button$/,` li:nth-child(${i+1}) button`)}`);
    console.log('STOP',width,c.slug,i+1);await waitArrival();await page.waitForFunction(expected=>{const e=document.querySelector('[data-journey-scene],[data-designid-stop],.sg-immersive-environment');return (e?.dataset.journeyScene||e?.dataset.designidStop||e?.dataset.sceneModule)===expected},{timeout:30000},stops[i].id);const before=await state();assert.equal(before.reader,false);const art=await sceneArt();await overflow();await snap(`${width}-${c.slug}-stop-${i+1}`);
    await start();const title=await page.$eval('.journey-active-lesson h2',e=>e.textContent.trim());const expected=c.modules.flatMap(m=>m.lessons).find(l=>l.slug===stops[i].lessons[0]);assert.equal(title,expected.title,'Continue must open first represented lesson');await overflow();
    await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.journey-active-lesson img')].map(async e=>{e.loading='eager';try{await e.decode()}catch{}}))});
    const media=await page.evaluate(()=>({images:[...document.querySelectorAll('.journey-active-lesson img')].map(e=>({src:e.currentSrc,loaded:e.complete&&e.naturalWidth>0})),audio:[...document.querySelectorAll('.journey-active-lesson audio')].map(e=>e.currentSrc||e.src||e.querySelector('source')?.src)}));assert(media.images.every(i=>i.loaded),'Original reader image failed loading');
    await snap(`${width}-${c.slug}-reader-${i+1}`);await close();assert.deepEqual(await state(),before,'Close must return to same scene');results.push({width,trail:c.slug,stop:i+1,firstLesson:expected.slug,art,media,nativeTouch:width<700});
   }
  }
 }
 if(process.env.TW_SKIP_DEEP!=='1'&&!process.env.TW_NAV_ONLY){
 // All canonical lesson deep routes. Continue intentionally goes to stop's FIRST lesson,
 // so choose the actual lesson again through the URL while reader is open if supported.
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 for(const c of current)for(const l of c.modules.flatMap(m=>m.lessons)){
  await open(c,l.slug);const art=await sceneArt();
  if(c.slug==='designid-foundations'){await start();await button('^Map$');const handles=await page.$$('.designid-lesson-accordion li button');let selected=false;for(const handle of handles){if(await handle.$eval('strong',e=>e.textContent.trim())===l.title){await handle.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));const box=await handle.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);selected=true;break}}assert(selected,'Retained lesson menu target '+l.slug);await page.waitForFunction(t=>document.querySelector('.journey-active-lesson h2')?.textContent.trim()===t,{},l.title);}
  const deepTitle=await page.$eval('.journey-active-lesson h2',e=>e.textContent.trim());assert.equal(deepTitle,l.title,'Deep link must select canonical lesson before Continue');
  const authored=await page.$eval('.journey-active-lesson',e=>e.textContent.replace(/\s+/g,' ').trim());
  const probes=(l.data.body||[]).flatMap(b=>typeof b==='string'?[b]:b.kind==='list'?b.items:b.kind==='scripture'?(Array.isArray(b.text)?b.text:[b.text]):[]);
  for(const text of probes)assert(authored.includes(text.replace(/\s+/g,' ').trim()),'Missing authored body on deep route '+l.slug);
  const sourceMedia=await page.evaluate(()=>({images:[...document.querySelectorAll('.journey-active-lesson img')].map(e=>e.getAttribute('src')),audio:[...document.querySelectorAll('.journey-active-lesson audio')].map(e=>e.getAttribute('src')||e.querySelector('source')?.getAttribute('src'))}));
  if(!(await state()).reader)await start();
  // Deep arrival represents a scene; route preservation is checked before Continue resets to first.
  const sceneTitle=await page.$eval('.journey-active-lesson h2',e=>e.textContent.trim());
  results.push({deepRoute:l.slug,trail:c.slug,arrivalDecoded:true,canonicalTitle:deepTitle,bodyProbes:probes.length,sourceMedia,sceneTitle,art});
 }
 }
 if(process.env.TW_NAV_ONLY){
 const waitState=async(reader,scene)=>page.waitForFunction((r,s)=>{const j=document.querySelector('[data-journey-reader-open]'),id=document.querySelector('[data-designid-stop]'),sg=document.querySelector('.sg-immersive-environment');const actualReader=j?j.dataset.journeyReaderOpen==='true':id?id.dataset.readerOpen==='true':sg?.dataset.sceneState==='reader';const actualScene=document.querySelector('[data-journey-scene]')?.dataset.journeyScene||id?.dataset.designidStop||sg?.dataset.sceneModule;return actualReader===r&&(j&&r||actualScene===s)},{timeout:30000},reader,scene);
 for(const width of [1280,390]){await page.setViewport({width,height:844,isMobile:width<700,hasTouch:width<700});for(const c of current.filter(c=>!process.env.TW_TRAILS||process.env.TW_TRAILS.split(',').includes(c.slug))){await open(c,c.modules[0].lessons[0].slug);const firstScene=(await state()).scene;await start();const first=c.modules[0].lessons;
  if(c.slug==='designid-foundations'){
   await button('^Complete & Next:');await waitState(false,'launch');await start();
   for(const slug of ['saved-by-grace','on-purpose-for-purpose']){await button('^Complete & Next:');await waitState(true,'launch');const title=c.modules.flatMap(m=>m.lessons).find(l=>l.slug===slug).title;await page.waitForFunction(t=>document.querySelector('.journey-active-lesson h2')?.textContent.trim()===t,{},title)}
   await button('^Complete & Next:');await waitState(false,'overview');await start();await button('^Previous:');await waitState(false,'launch');results.push({width,trail:c.slug,nativeNext:true,sameSceneReaderSteps:2,classroomToLaunchWithinModule:true,launchToReportArrival:true,nativePreviousArrival:true,simulatedCompletionOnly:true});console.log('NAV PASS',width,c.slug);continue;
  }
  for(let i=0;i<first.length;i++){const target=i+1<first.length?first[i+1]:c.modules[1].lessons[0];await button('^Complete & Next:');const cross=i===first.length-1;await waitState(!cross,cross?(c.slug==='designid-foundations'?'launch':'2'):firstScene);if(!cross)await page.waitForFunction(t=>document.querySelector('.journey-active-lesson h2')?.textContent.trim()===t,{},target.title);else{await start();assert.equal(await page.$eval('.journey-active-lesson h2',e=>e.textContent.trim()),target.title);await button('^Previous:');await waitState(false,firstScene)}
  }
  results.push({width,trail:c.slug,nativeNext:true,sameSceneReaderSteps:first.length-1,crossSceneArrival:true,nativePreviousArrival:true,simulatedCompletionOnly:true});console.log('NAV PASS',width,c.slug);
 }
 const c=current.find(c=>c.slug==='designid-foundations');await open(c,'what-is-in-the-report');await start();await button('^Complete & Next:');await waitState(false,'profile');await start();await page.waitForFunction(()=>document.querySelector('.journey-active-lesson h2')?.textContent.trim()==='Your Design Profile');await button('^Previous:');await waitState(false,'overview');results.push({width,trail:c.slug,withinModuleSceneTransition:'overview → profile → overview',nativeNext:true,nativePrevious:true,simulatedCompletionOnly:true});console.log('NAV WITHIN-MODULE PASS',width);
 }
 summary.limits+=' Navigation mode uses synthetic successful completion replies for intercepted POSTs; no learner completion is written.';
 }
 assert.deepEqual(errors,[],'Browser JavaScript errors');assert.deepEqual(failedAssets,[],'Image/audio HTTP failures');
 assert(progressGets.length>0,'Expected intercepted checklist requests');
 summary.status='PASS';console.log('Browser PASS',results.length,'cases');
}catch(e){summary.status='FAIL';summary.message=e.stack;if(page)await page.screenshot({path:out+'/failure.jpg',type:'jpeg'}).catch(()=>{});throw e}
finally{fs.writeFileSync(out+'/qa.json',JSON.stringify(summary,null,2));await browser.close()}
