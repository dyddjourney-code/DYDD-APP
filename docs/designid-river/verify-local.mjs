import fs from 'node:fs';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
const base='http://localhost:3169';
const out='docs/designid-river/qa';fs.mkdirSync(out,{recursive:true});
const browser=await puppeteer.launch({args:chromium.args.filter(x=>x!=='--single-process'),executablePath:await chromium.executablePath(),headless:true});
const cfg=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));assert.equal(cfg.ref,'atemrshtshxoqnuevvqu');
const admin=createClient(cfg.project_url,cfg.service_role_key,{auth:{persistSession:false}});
const who=await admin.auth.admin.getUserById('bf8d59a6-69f6-4b30-82ad-fa722c3879a4');assert.equal(who.data.user.email,'willoughby.john@gmail.com');
const entry=await admin.auth.admin.generateLink({type:'magiclink',email:who.data.user.email});assert(!entry.error);
const env=fs.readFileSync('.env.local','utf8');const anonKey=env.split('\n').find(x=>x.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY='))?.split('=').slice(1).join('=').replace(/^['"]|['"]$/g,'');
const jar=[];const auth=createServerClient(cfg.project_url,anonKey,{cookies:{getAll:()=>jar,setAll:items=>{for(const i of items)jar.push(i)}}});
const session=await auth.auth.verifyOtp({token_hash:entry.data.properties.hashed_token,type:'magiclink'});assert(!session.error);
await browser.setCookie(...jar.map(c=>({name:c.name,value:c.value,url:base,path:'/',httpOnly:true,sameSite:'Lax'})));
const page=await browser.newPage();const errors=[],writes=[],results=[];page.on('pageerror',e=>errors.push(e.message));
const stops=[['classroom','welcome-to-designid'],['launch','biblical-foundation'],['overview','what-is-in-the-report'],['profile','your-design-profile'],['capacity','reflection-capacity'],['integrated','integrative-reflections'],['learning','learning-and-contribution'],['shadow','shadow-reflections'],['exit','beautiful-journey']];
const all=['welcome-to-designid','biblical-foundation','saved-by-grace','on-purpose-for-purpose','what-is-in-the-report','your-design-profile','reflection-capacity','integrative-reflections','learning-and-contribution','shadow-reflections','beautiful-journey','exploring-the-dydd-ecosystem','call-to-arms'];
const fixture={completed:all,awards:[],legacyComplete:false,complete:true,signedIn:true,reviewAllLessons:true};
await page.setRequestInterception(true);page.on('request',r=>{
 if(!['GET','HEAD','OPTIONS'].includes(r.method())) {writes.push(new URL(r.url()).pathname);return r.respond({status:200,contentType:'application/json',body:JSON.stringify(new URL(r.url()).pathname==='/api/course-progress'?fixture:{ok:true})});}
 if(new URL(r.url()).pathname==='/api/course-progress')return r.respond({status:200,contentType:'application/json',body:JSON.stringify(fixture)});
 return r.continue();
});
try{
 for(const width of [1280,390,320]){
  await page.setViewport({width,height:width>700?900:844,isMobile:width<700,hasTouch:width<700});
  await page.goto(base+'/courses/designid-foundations?lesson=welcome-to-designid',{waitUntil:'domcontentloaded',timeout:180000});
  await page.waitForSelector('[data-designid-stop="classroom"]',{timeout:180000});await page.waitForFunction(()=>!document.querySelector('button[class*="continueButton"]').disabled);
  for(const [index,[id,slug]] of stops.entries()){
   if(index){await page.click('button[aria-controls="designid-river-map"]');const selector=`#designid-river-map ol[aria-label="Nine scene stops"] li:nth-child(${index+1}) button`;await page.$eval(selector,e=>e.scrollIntoView({block:'center'}));if(width<700)await page.tap(selector);else await page.click(selector);}
   await page.waitForFunction(id=>document.querySelector('[data-designid-stop]')?.dataset.designidStop===id&&document.querySelector('[data-reader-open]')?.dataset.readerOpen==='false',{},id);
   await page.waitForFunction(()=>{const i=document.querySelector('[class*="sceneImage"]');return i?.complete&&i.naturalWidth>0});
   assert.equal(await page.$('.journey-active-lesson'),null);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.screenshot({path:`${out}/${width}-${id}.jpg`,type:'jpeg',quality:83});
   if(width<700)await page.tap('button[class*="continueButton"]');else await page.click('button[class*="continueButton"]');
   await page.waitForSelector('.journey-active-lesson');await page.waitForFunction(()=>document.activeElement===document.querySelector('.journey-active-lesson h2'));
   assert.equal(await page.$eval('[data-reader-open]',e=>e.dataset.readerOpen),'true');
   assert(await page.$eval('.journey-active-lesson h2',e=>e.textContent.length>0));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.click('button[class*="closeReader"]');await page.waitForFunction(()=>document.querySelector('[data-reader-open]')?.dataset.readerOpen==='false');
   results.push({width,id,slug,heldArrival:true,continue:true,close:true});
  }
  await page.click('button[aria-controls="designid-river-map"]');assert.equal(await page.$$eval('.designid-lesson-accordion ol li',es=>es.length),13); // all three original modules remain
  assert.equal(await page.$$eval('.journey-module-toggle',es=>es.length),3);
  assert.equal(await page.$eval('#designid-river-map a',a=>new URL(a.href).hash),'#results-designid');await page.keyboard.press('Escape');
 }
 // Every same-module scene boundary must hold; shared launch lessons remain in reader.
 await page.setViewport({width:1280,height:900});
 for(const [slug,expected,reader] of [['biblical-foundation','launch','true'],['on-purpose-for-purpose','overview','false'],['your-design-profile','capacity','false'],['shadow-reflections','exit','false']]){
  await page.goto(base+'/courses/designid-foundations?lesson='+slug,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.querySelector('button[class*="continueButton"]')?.disabled);
  // Continue intentionally opens first at shared stop; select exact later lesson from drawer after opening.
  await page.click('button[class*="continueButton"]');await page.waitForSelector('.journey-active-lesson');
  if(slug==='on-purpose-for-purpose'){
   await page.click('button[aria-controls="designid-river-map"]');await page.click('.designid-lesson-accordion li:nth-child(4) button');
  }
  await page.$eval('.course-completion-controls > button',b=>b.scrollIntoView({block:'center'}));await page.click('.course-completion-controls > button');
  await page.waitForFunction((expected,reader)=>{const e=document.querySelector('[data-designid-stop]');return e.dataset.designidStop===expected&&e.dataset.readerOpen===reader},{},expected,reader);
  results.push({boundary:slug,expected,reader});
 }
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);assert.equal(await page.$eval('[class*="waterFlow"]',e=>getComputedStyle(e).animationName),'none');
 assert.deepEqual(errors,[]);fs.writeFileSync(out+'/result.json',JSON.stringify({status:'PASS',results,errors,interceptedWrites:writes,limits:'Local authenticated owner view; checklist fixture; all non-read browser requests intercepted. No learner writes or deploy.'},null,2));console.log('PASS',results.length,'DesignID cases');
}catch(error){await page.screenshot({path:out+'/failure.jpg'}).catch(()=>{});fs.writeFileSync(out+'/result.json',JSON.stringify({status:'FAIL',message:error.message,results,errors,interceptedWrites:writes},null,2));throw error;}finally{await browser.close();}
