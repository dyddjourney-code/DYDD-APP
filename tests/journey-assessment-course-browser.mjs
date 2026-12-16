/** Read-only Sandbox2 browser QA. Fixture opt-in requires temporary local route;
 * hosted reruns use actual pages only. No learner writes or production calls.
 * Run: JOURNEY_TEST_BASE=https://dydd-online-school-sandbox-2.vercel.app node tests/journey-assessment-course-browser.mjs
 * Local fixture replay: copy outputs/.../browser/fixture-source.tsx.txt to
 * app/%5F%5Fjourney-flow-fixture/page.tsx, set JOURNEY_FLOW_FIXTURE=1; remove route afterward. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {launchReviewBrowser,authenticateReviewPage} from '../scripts/journey-review-browser.mjs';
const base=process.env.JOURNEY_TEST_BASE||'http://localhost:3157';
const host=new URL(base).hostname;
assert(['localhost','127.0.0.1','dydd-online-school-sandbox-2.vercel.app'].includes(host),'Sandbox2 only');
const fixture=process.env.JOURNEY_FLOW_FIXTURE==='1';
assert(!fixture||['localhost','127.0.0.1'].includes(host),'Fixture local only');
const out=process.env.JOURNEY_FLOW_OUTPUT||'outputs/journey-assessment-course-2026-12-16/browser';
fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],blockedWrites=[],blockedExternal=[],artifactRequests=[];
const browser=await launchReviewBrowser();
const widths=(process.env.JOURNEY_FLOW_WIDTHS||'1920,1280,768,390,320').split(',').map(Number);
try {
 const page=await browser.newPage();await authenticateReviewPage(page);page.setDefaultTimeout(45000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.setRequestInterception(true);
 page.on('request',r=>{const u=new URL(r.url());
  if(u.pathname==='/api/artifacts/journey-browser-fixture/download') {artifactRequests.push(u.pathname+u.search);return void r.respond({status:200,contentType:'text/html',body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font:18px system-ui;padding:16px"><h1>Report fixture — no learner data</h1><p>Intercepted canonical artifact request. This is synthetic report content, not a real saved report.</p><button id="report-focus">Read report fixture</button></body></html>'});}
  if(u.origin===new URL(base).origin&& !['GET','HEAD'].includes(r.method())){blockedWrites.push({path:u.pathname,method:r.method()});return void r.respond({status:403,contentType:'application/json',body:'{"error":"Read-only browser QA"}'});}
  if(['http:','https:'].includes(u.protocol)&&u.origin!==new URL(base).origin){blockedExternal.push(u.hostname);return void r.abort();}
  void r.continue();
 });
 async function overflow(label){const dims=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));assert(dims.document<=dims.viewport+1,label+JSON.stringify(dims));return dims;}
 for(const width of widths){await page.setViewport({width,height:1000});
  for(const [slug,assessment] of [['gifts-the-spiritual-gifts-assessment-with-dydd-57',false],['gifts-what-are-and-are-not-the-spiritual-gifts-58',false],['gifts-assessment-time-spiritual-gifts',true]]){
   await page.goto(base+'/journey?lesson='+slug,{waitUntil:'domcontentloaded'});await page.waitForSelector('.journey-active-lesson');
   await page.waitForFunction(slug=>location.search.includes(slug)&&document.querySelector('.journey-active-lesson')?.textContent.includes(slug.includes('assessment-time')?'Discover your Spiritual Gifts':slug.includes('what-are')?'What are and are not':'The spiritual Gifts'),{},slug);
   await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Continue with Gifts'&&!b.disabled));
   const open=await page.evaluateHandle(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Continue with Gifts'));
   await open.asElement().click();await open.dispose();
   await page.waitForSelector('.journey-active-lesson:not([hidden])',{visible:true});
   assert.equal(await page.$$eval('.journey-active-lesson [aria-haspopup="dialog"]',es=>es.filter(e=>/snapshot/i.test(e.textContent)).length),0,'No snapshot control before Unpack '+slug+'/'+width);
   if(assessment){const text=await page.$eval('.journey-active-lesson',e=>e.textContent);for(const t of ['1. Take the assessment.','2. Complete the Spiritual Gifts course.','3. Return to this lesson.'])assert(text.includes(t));assert(await page.$('.journey-active-lesson a[href*="/courses/arrival/spiritual-gifts"]'));}
   const dims=await overflow(slug);await page.$eval('.journey-active-lesson',e=>e.scrollIntoView());await page.screenshot({path:`${out}/journey-${slug}-${width}.png`,fullPage:true});results.push({kind:'actual-Journey',slug,width,...dims,noSnapshot:true,assessmentPrep:assessment});
  }
  if(fixture)for(const variant of ['unpack','compact','hidden']){
   await page.goto(base+'/__journey-flow-fixture?variant='+variant,{waitUntil:'domcontentloaded'});await page.waitForSelector('#outside');
   assert.equal(await page.$$eval('[aria-haspopup="dialog"]',es=>es.length),variant==='hidden'?0:1);
   if(variant==='hidden'){results.push({kind:'actual-component-fixture',variant,width,...await overflow(variant)});continue;}
   const text=await page.$eval('main',e=>e.textContent);assert(text.includes('December 2, 2026 at 10:30 AM'));
   if(variant==='unpack'){assert.deepEqual(await page.$$eval('main li',es=>es.map(e=>e.textContent)),['Teaching','Mercy','Encouragement','Leadership','Giving']);assert.equal(await page.$eval('main ul',e=>getComputedStyle(e).listStyleType),'none');assert(!/score|points/i.test(text));}
   else assert.equal(await page.$$eval('main li',es=>es.length),0);
   await overflow(variant);await page.screenshot({path:`${out}/fixture-${variant}-${width}.png`,fullPage:true});
   await page.click('[aria-haspopup="dialog"]');await page.waitForSelector('dialog[open] iframe');
   await page.waitForFunction(()=>document.querySelector('iframe')?.contentDocument?.querySelector('#report-focus'));
   assert.equal(await page.$eval('iframe',e=>e.getAttribute('src')),'/api/artifacts/journey-browser-fixture/download?view=snapshot');
   assert(await page.$eval('dialog',e=>!!e.getAttribute('aria-labelledby')&&!!document.getElementById(e.getAttribute('aria-labelledby'))));
   assert.equal(await page.evaluate(()=>document.activeElement?.textContent),'Close snapshot');
   const bounds=await page.$eval('dialog',e=>{const r=e.getBoundingClientRect();return {x:r.x,right:r.right,width:r.width,height:r.height};});assert(bounds.x>=0&&bounds.right<=width+1,'Modal within viewport');
   await page.screenshot({path:`${out}/fixture-${variant}-modal-${width}.png`,fullPage:true});
   await page.keyboard.down('Shift');await page.keyboard.press('Tab');await page.keyboard.up('Shift');assert.notEqual(await page.evaluate(()=>document.activeElement?.id),'outside','Background inert');
   const frame=await (await page.$('iframe')).contentFrame();await frame.click('#report-focus');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('dialog').open);
   assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-haspopup')),'dialog','Focus restored after iframe Escape');
   await page.click('[aria-haspopup="dialog"]');await page.click('dialog button');await page.waitForFunction(()=>!document.querySelector('dialog').open);assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-haspopup')),'dialog');
   results.push({kind:'actual-component-fixture',variant,width,date:true,topFive:variant==='unpack',oneControl:true,canonicalArtifactIframe:true,iframeEscape:true,focusRestored:true,closeButton:true,modalBounds:bounds,...await overflow(variant)});
  }
 }
 await page.goto(base+'/courses/spiritual-gifts-service',{waitUntil:'domcontentloaded'});await page.waitForSelector('main');const courseText=await page.$eval('main',e=>e.textContent);assert(/Spiritual Gifts/i.test(courseText));await page.screenshot({path:out+'/ordinary-course-smoke.png',fullPage:true});results.push({kind:'ordinary-course-smoke',path:'/courses/spiritual-gifts-service',titlePresent:true,...await overflow('ordinary course')});
 assert.deepEqual(errors,[],'Runtime errors');
 console.log(JSON.stringify({status:'PASS',cases:results.length,fixture,blockedWriteCount:blockedWrites.length}));
} catch(e){fs.writeFileSync(out+'/failure.txt',e.stack);throw e;}finally{fs.writeFileSync(out+'/evidence.json',JSON.stringify({base,fixture,limitations:'Anonymous actual pages have no report; snapshot component verified only with explicit synthetic in-memory fixture and intercepted report HTML. No real report or authenticated ownership proof.',results,errors,blockedWrites,blockedExternalHosts:[...new Set(blockedExternal)],artifactRequests},null,2));await browser.close();}
