import fs from 'node:fs';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const base=process.env.PROFILE_BASE||'http://127.0.0.1:3183';
const out='/home/openclaw/.openclaw/workspace/outputs/profile-passport-20261218';
const tag=base.startsWith('https')?'hosted':'local';
const errors=[],writes=[],checks=[];
const proxy=base.startsWith('https')&&process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const browser=await puppeteer.launch({executablePath:'/tmp/chromium',headless:true,acceptInsecureCerts:true,args:['--no-sandbox','--disable-dev-shm-usage',...(proxy?['--proxy-server='+proxy.origin]:[])]});
const ok=(v,m)=>{assert(v,m);checks.push(m)};
try {
 const jar=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json')).cookies;
 await browser.setCookie(...jar.map(c=>({name:c.name,value:c.value,url:base,path:'/',httpOnly:true,secure:base.startsWith('https'),sameSite:'Lax'})));
 const page=await browser.newPage();
 if(proxy)await page.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.setRequestInterception(true);
 page.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method())){writes.push(new URL(r.url()).pathname);return r.abort()}return r.continue()});
 async function clickText(selector,text){const e=await page.evaluateHandle(([selector,text])=>[...document.querySelectorAll(selector)].find(e=>e.textContent.trim()===text),[selector,text]);assert(e.asElement(),text);await e.asElement().click();}
 for(const width of [1440,768,390,320]) {
  await page.setViewport({width,height:1000,isMobile:width<500,hasTouch:width<500});
  await page.goto(base+'/profile',{waitUntil:'networkidle2',timeout:90000});
  await page.waitForSelector('#your-profile');
  await page.waitForFunction(()=>!document.querySelector('[aria-label="Loading your profile"]'));
  ok(await page.$eval('#your-profile',e=>e.dataset.profilePalette==='fieldnotes'),'fixed Field Notes '+width);
  ok(!await page.$('fieldset[class*=palettes]'),'no color selector '+width);
  const top=await page.$eval('.profile-page-top',e=>e.innerText);ok(top.includes('Sign out'),'top sign out '+width);
  await clickText('#your-profile button','Edit profile');await page.waitForSelector('#your-profile form');await clickText('#your-profile form button','Cancel');ok(!await page.$('#your-profile form'),'edit/cancel '+width);
  await page.screenshot({path:`${out}/${tag}-profile-${width}.png`,fullPage:true});
  await page.click('.profile-account-section > summary');
  const body=await page.$eval('.profile-account-section',e=>e.innerText);
  for(const t of ['Your Access','Free Access','$4.99 / month','$9.99 / month add-on','$14.98 / month combined','Subscription & Billing','Assessment Timing Rules'])ok(body.includes(t),t+' '+width);
  ok(!/Blazing New Trails|Lifetime personal all-access|Purchases & history/.test(await page.$eval('body',e=>e.innerText)),'removed old surfaces '+width);
  for(const tier of ['Free Access','DYDD Membership','DYDD Membership + Camp Circles']) {
   await page.click(`button[aria-label="Explore ${tier}"]`);await page.waitForSelector('.profile-account-modal[open]');
   ok(await page.$eval('#profile-account-modal-title',(e,t)=>e.textContent===t,tier),'explore '+tier+' '+width);
   if(tier==='DYDD Membership')ok((await page.$eval('.profile-modal-content',e=>e.innerText)).includes('DesignPD is included'),'DesignPD included '+width);
   await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.profile-account-modal').open);
   ok(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')?.startsWith('Explore')),'dialog focus returned '+width);
  }
  await clickText('.profile-account-section button','Billing history');await page.waitForSelector('.profile-account-modal[open]');await page.keyboard.press('Escape');
  await page.click('.profile-timing-link');await page.waitForSelector('.profile-account-modal[open]');ok((await page.$eval('.profile-modal-content',e=>e.innerText)).includes('90 days'),'timing consolidated '+width);await page.keyboard.press('Escape');
  await page.screenshot({path:`${out}/${tag}-account-${width}.png`,fullPage:true});
  await page.click('.passport-book-toggle');await page.waitForSelector('.ranger-passport-cover');
  await page.$eval('.ranger-passport',e=>e.scrollIntoView({block:'start'}));await (await page.$('.ranger-passport')).screenshot({path:`${out}/${tag}-passport-cover-${width}.png`});
  await clickText('.ranger-passport-nav button','Open book');await page.waitForSelector('.ranger-passport-page');
  ok((await page.$$('.ranger-passport-page')).length===(width>980?2:1),'correct spread/page '+width);
  ok(await page.$eval('.passport-badge-button img',e=>getComputedStyle(e).filter==='none'),'badge original unfaded '+width);
  await page.click('.passport-badge-button');await page.waitForSelector('.passport-detail-sheet[open]');ok((await page.$eval('.passport-detail-sheet',e=>e.innerText)).toLowerCase().includes('earn it by'),'badge requirements popup '+width);await page.keyboard.press('Escape');
  await (await page.$('.ranger-passport')).screenshot({path:`${out}/${tag}-passport-open-${width}.png`});
  let turns=0;while(!await page.$eval('.ranger-passport-nav button:last-child',e=>e.disabled)){await clickText('.ranger-passport-nav button','Next');turns++;assert(turns<30)}
  ok(turns>1,'all passport pages reached '+width);await clickText('.ranger-passport-nav button','Previous');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow '+width);
  console.log('PASS responsive and interactions',width);
 }
 // Browser-only GET fixtures exercise current-state controls without billing mutations.
 const fixturePage=await browser.newPage(); if(proxy)await fixturePage.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 await fixturePage.setViewport({width:1440,height:1000});
 let fixtureTier=0;
 await fixturePage.setRequestInterception(true);
 fixturePage.on('request',r=>{
  const path=new URL(r.url()).pathname;
  if(!['GET','HEAD','OPTIONS'].includes(r.method())) {writes.push(path);return r.abort();}
  if(path==='/api/stripe/test-purchase-options')return r.respond({status:200,contentType:'application/json',body:JSON.stringify({personal:fixtureTier>0,leadership:fixtureTier===2,lifetime:false,verified:true})});
  if(path==='/api/commerce/subscriptions')return r.respond({status:200,contentType:'application/json',body:JSON.stringify({subscriptions:fixtureTier?[{id:'sub_browser_fixture',capability:'personal',status:'active',cancelPending:false,paidThrough:'2027-01-19T12:00:00Z',renewsAt:'2027-01-19T12:00:00Z'}]:[]})});
  return r.continue();
 });
 for(fixtureTier=0;fixtureTier<3;fixtureTier++) {
  await fixturePage.goto(base+'/profile',{waitUntil:'networkidle2',timeout:90000});await fixturePage.click('.profile-account-section > summary');
  await fixturePage.waitForFunction(()=>document.querySelector('.profile-access-row .account-current'));
  const row=await fixturePage.$eval('.profile-access-row:has(.account-current)',e=>e.querySelector('h4').textContent);
  const serverGrantRetained=fixtureTier===0&&row==='DYDD Membership';
  ok(serverGrantRetained||row===['Free Access','DYDD Membership','DYDD Membership + Camp Circles'][fixtureTier],serverGrantRetained?'trusted server grant preserved over synthetic free response':'fixture current access tier '+fixtureTier);
  if(fixtureTier===0){await fixturePage.click('.profile-access-actions .primary');await fixturePage.waitForSelector('.profile-account-modal[open]');ok((await fixturePage.$eval('.profile-modal-content',e=>e.innerText)).includes('Checkout for these updated offers is not available yet'),'updated offer does not enter mismatched checkout');await fixturePage.keyboard.press('Escape');}
  if(fixtureTier===1){ok((await fixturePage.$eval('.profile-billing',e=>e.innerText)).includes('January 19, 2027'),'fixture exact paid-through and billing dates');await fixturePage.click('.profile-billing .account-subscription-status button');await fixturePage.waitForSelector('.membership-cancel-dialog[open]');ok((await fixturePage.$eval('.membership-cancel-dialog',e=>e.innerText)).includes('January 19, 2027'),'existing cancellation confirmation retained');await fixturePage.keyboard.press('Escape');}
 }
 await fixturePage.close();
 ok(!errors.length,'zero runtime errors');ok(!writes.length,'zero non-read requests');
 fs.writeFileSync(`${out}/${tag}-qa.json`,JSON.stringify({status:'PASS',checks,errors,writes,base},null,2));console.log('PASS',checks.length);
} catch(e) {fs.writeFileSync(`${out}/${tag}-qa.json`,JSON.stringify({status:'FAIL',error:String(e),checks,errors,writes},null,2));throw e;} finally {await browser.close()}
