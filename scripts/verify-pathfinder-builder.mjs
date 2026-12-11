/** Actual Pathfinder UI; isolated API fixture only. No learner writes pass through. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import load from './fruitlife-test-load.cjs';
import {launchReviewBrowser,authenticateReviewPage} from './journey-review-browser.mjs';
const base=process.env.PF_BASE||'http://localhost:3158',out=process.env.PF_OUT||'outputs/pathfinder-builder-v1-dec11';
assert(['http://localhost:3158','https://dydd-online-school-sandbox-2.vercel.app'].includes(base));fs.mkdirSync(out,{recursive:true});
const catalog=load('lib/reflections/catalog.ts').getReflectionExperience('discover-your-divine-design').questions;
const q=catalog.find(q=>q.moduleTitle.toLowerCase().includes('identity'));assert(q,'Live Identity source question');
const userId='00000000-0000-4000-8000-000000003158',roundId=randomUUID(),now=new Date().toISOString();
const sourceText='TEST ONLY isolated saved reflection. I notice patient listening and welcoming people.';
const source={question_id:q.id,revision:2,round_id:roundId,response:sourceText,prompt:q.prompt,lesson_slug:q.lessonSlug,lesson_title:q.lessonTitle,module:q.moduleTitle,saved_at:now,current:true,roundDate:now};
const rows=new Map(),history=new Map(),mutations=new Map();let failNext=false,conflictNext=false;
const report={base,started:now,fixture:'TEST ONLY; in-memory backend, stable source question from live catalog',sourceQuestion:q.id,results:[],runtimeErrors:[],blocked:[],writes:[],status:'RUNNING'};
const saveReport=()=>fs.writeFileSync(out+'/qa.json',JSON.stringify(report,null,2));
const browser=await launchReviewBrowser();let page;
try{
 const cookiePath='/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json';
 if(fs.existsSync(cookiePath)){const {cookies}=JSON.parse(fs.readFileSync(cookiePath));await browser.setCookie(...cookies.map(c=>({name:c.name,value:c.value,domain:new URL(base).hostname,path:'/',secure:base.startsWith('https:')})));}
 page=await browser.newPage();page.on('dialog',dialog=>dialog.accept());await authenticateReviewPage(page);page.on('pageerror',e=>report.runtimeErrors.push(e.message));
 await page.setRequestInterception(true);
 page.on('request',async req=>{try{
  const u=new URL(req.url()),reply=(body,status=200)=>req.respond({status,contentType:'application/json',body:JSON.stringify(body)});
  if(u.origin===base&&u.pathname==='/api/pathfinder/sources')return reply({sources:[source],designIdHtml:'<p>TEST ONLY: no assessment snapshot in this isolated QA fixture.</p>',gifts:null});
  if(u.origin===base&&u.pathname==='/api/pathfinder'){
   if(req.method()==='GET')return reply({userId,declarations:[...rows.values()],...(u.searchParams.has('id')?{versions:history.get(u.searchParams.get('id'))||[]}: {})});
   const b=JSON.parse(req.postData());report.writes.push({action:b.action,id:b.id,expectedRevision:b.expectedRevision,mutationId:b.mutationId});
   assert.equal(b.action,'save');if(failNext){failNext=false;return reply({error:'TEST ONLY temporary save outage. Draft retained; retry.'},503);}
   if(conflictNext){conflictNext=false;const latest=structuredClone(rows.get(b.id));latest.revision++;latest.document.title='TEST ONLY concurrent account title';rows.set(b.id,latest);return reply({error:'TEST ONLY another tab changed this declaration.',declaration:latest},409);}
   if(mutations.has(b.mutationId))return reply({declaration:mutations.get(b.mutationId)});
   const old=rows.get(b.id);if((old?.revision||0)!==b.expectedRevision)return reply({error:'TEST ONLY revision conflict',declaration:old||null},409);
   const row={id:b.id,document:b.document,revision:b.expectedRevision+1,archived_at:b.archived?now:null,updated_at:new Date().toISOString()};rows.set(row.id,structuredClone(row));mutations.set(b.mutationId,structuredClone(row));history.set(row.id,[{...structuredClone(row),created_at:row.updated_at,mutation_id:b.mutationId},...(history.get(row.id)||[])]);return reply({declaration:row});
  }
  if(!['GET','HEAD','OPTIONS'].includes(req.method())){report.blocked.push({method:req.method(),path:u.pathname});return reply({error:'TEST ONLY browser writes blocked'},403);}
  return req.continue();
 }catch(e){report.runtimeErrors.push(e.message);if(!req.isInterceptResolutionHandled())await req.abort();}});
 const visible=async(selector,text)=>{const h=await page.evaluateHandle(({selector,text})=>[...document.querySelectorAll(selector)].find(e=>e.checkVisibility()&&e.getBoundingClientRect().width&&!(e instanceof HTMLButtonElement&&e.disabled)&&(!text||e.textContent.trim()===text)),{selector,text});assert(h.asElement(),`Visible ${selector}: ${text}`);return h.asElement();};
 const click=async text=>{await page.waitForFunction(text=>[...document.querySelectorAll('button')].some(e=>e.checkVisibility()&&e.getBoundingClientRect().width&&!e.disabled&&e.textContent.trim()===text),{timeout:30000},text);const h=await visible('button',text);await h.click();};
 const fill=async(selector,value)=>{const h=await visible(selector);await h.focus();await page.keyboard.down('Control');await page.keyboard.press('A');await page.keyboard.up('Control');await page.keyboard.type(value);};
 const waitText=async text=>page.waitForFunction(t=>document.body.innerText.includes(t),{timeout:10000},text);
 const title=()=>page.$eval('input[aria-label="Creative declaration title"]',e=>e.value);
 const blocks=()=>page.$$eval('main article textarea',es=>es.map(e=>e.value));
 const check=(name)=>{report.results.push({name,status:'PASS'});saveReport();console.log('PASS',name);};
 const save=async()=>{await click('Save draft');await page.waitForFunction(()=>[...document.querySelectorAll('header [role="status"]')].some(e=>e.textContent==='Saved to account'));};
 await page.setViewport({width:1280,height:950});await page.goto(base+'/pathfinder',{waitUntil:'domcontentloaded',timeout:90000});await waitText('Create a declaration');check('empty state');
 await click('Create a declaration');await fill('input[aria-label="Creative declaration title"]','TEST ONLY Listening invitation');await click('+ Write a block');await fill('main article textarea','TEST ONLY original writing');await save();const first=[...rows.keys()][0];
 await page.reload({waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>document.querySelector('input[aria-label="Creative declaration title"]')||document.body.innerText.includes('Recover working drafts'));assert.equal(await title(),'TEST ONLY Listening invitation');assert.deepEqual(await blocks(),['TEST ONLY original writing']);check('title and block save/reload');
 await click('+ New declaration');await fill('input[aria-label="Creative declaration title"]','TEST ONLY Second expression');await save();assert.equal(rows.size,2);await page.select('nav select[aria-label="Choose declaration"]',first);check('multiple independent declarations');
 await fill('aside textarea[aria-label="Source excerpt"]','TEST ONLY selected excerpt');await click('Insert excerpt');assert.deepEqual(await blocks(),['TEST ONLY original writing','TEST ONLY selected excerpt']);
 let edits=await page.$$('main article textarea');await edits[1].focus();await page.keyboard.type(' edited');await click('Move up');assert((await blocks())[0].includes('excerpt'));await click('Remove');assert.equal((await blocks()).length,1);await click('Undo last removal / replacement');assert.equal((await blocks()).length,2);await save();assert.equal(rows.get(first).document.sections[0].blocks[0].source.questionId,q.id);assert.equal(rows.get(first).document.sections[0].blocks[0].source.text,sourceText);check('source excerpt snapshot edit reorder remove Undo');
 await click('Whole document');assert.equal(await page.$$eval('main article h2',es=>es.length),7);await click('Whole document');check('whole document has seven sections');
 await click('Archive declaration');await page.waitForFunction(()=>document.body.innerText.includes('Restore declaration'));assert(rows.get(first).archived_at);await click('Restore declaration');await page.waitForFunction(()=>document.body.innerText.includes('Archive declaration'));await page.waitForFunction(()=>[...document.querySelectorAll('header [role="status"]')].some(e=>e.textContent==='Saved to account'));assert.equal(rows.get(first).archived_at,null);check('archive and restore');
 await click('Saved versions');await page.waitForSelector('dialog[open]');await page.$$eval('dialog[open] details',es=>es[es.length-1].open=true);await click('Restore this version');await page.waitForSelector('dialog[open]',{hidden:true});await page.waitForFunction(()=>document.querySelectorAll('main article textarea').length===1);assert.deepEqual(await blocks(),['TEST ONLY original writing']);await save();check('version restore creates new revision');
 await fill('input[aria-label="Creative declaration title"]','TEST ONLY retained after failure');failNext=true;await click('Save draft');await waitText('TEST ONLY temporary save outage');assert.equal(await title(),'TEST ONLY retained after failure');await save();const last=report.writes.slice(-2);assert.equal(last[0].mutationId,last[1].mutationId);check('503 retains writing and exact retry mutation');
 await fill('input[aria-label="Creative declaration title"]','TEST ONLY keep my working title');conflictNext=true;await click('Save draft');await waitText('A newer account version is available');await waitText('TEST ONLY concurrent account title');await click('Keep my writing as a separate declaration');await save();assert.equal(rows.size,3);assert([...rows.values()].some(r=>r.document.title==='TEST ONLY keep my working title'));check('optimistic conflict compare and fork');
 await fill('input[aria-label="Creative declaration title"]','TEST ONLY device recovery');await page.waitForFunction(id=>localStorage.getItem('pathfinder-recovery:'+id)?.includes('TEST ONLY device recovery'),{},userId);await page.reload({waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>document.querySelector('input[aria-label="Creative declaration title"]')||document.body.innerText.includes('Recover working drafts'));await waitText('Recover working drafts');await click('Recover working drafts');assert.equal(await title(),'TEST ONLY device recovery');await save();check('device recovery reviewed before save');
 for(const width of [1280,390,320]){
  await page.setViewport({width,height:950,isMobile:width<500,hasTouch:width<500});await page.evaluate(()=>document.fonts.ready);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow '+width);
  assert.equal(await page.$eval('input[aria-label="Creative declaration title"]',e=>getComputedStyle(e).color),'rgb(37, 56, 47)','Readable ink, not inherited dark-theme text');assert((await page.$eval('main h1',e=>getComputedStyle(e).fontFamily)).includes('DM Sans'),'Approved sans-serif workspace heading');await page.screenshot({path:out+'/'+width+'-builder.jpg',type:'jpeg',quality:88,fullPage:true});
  if(width<500)for(const name of ['Sections','Sources']){const trigger=await visible('button',name);await trigger.click();await page.waitForSelector('dialog[open]');assert(await page.$eval('dialog[open]',e=>e.contains(document.activeElement)));const bounds=await page.$eval('dialog[open]',e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,overflow:e.scrollWidth>e.clientWidth+1}));assert(bounds.left>=0&&bounds.right<=width+1&&!bounds.overflow,JSON.stringify(bounds));await page.screenshot({path:out+'/'+width+'-'+name.toLowerCase()+'.jpg',type:'jpeg',quality:88});await page.keyboard.press('Escape');assert.equal(await page.$('dialog[open]'),null);assert(await trigger.evaluate(e=>document.activeElement===e),'Escape focus returns '+name);}
  check('viewport '+width+' overflow and mobile dialog Escape/focus');
 }
 assert.deepEqual(report.runtimeErrors,[]);assert.deepEqual(report.blocked,[]);report.status='PASS';
}catch(e){report.status='FAIL';report.error=e.stack;console.error(e.stack);process.exitCode=1;if(page)await page.screenshot({path:out+'/failure.jpg',type:'jpeg',fullPage:true}).catch(()=>{});}finally{report.finished=new Date().toISOString();saveReport();await browser.close();}
