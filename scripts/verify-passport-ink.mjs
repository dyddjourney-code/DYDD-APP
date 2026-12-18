import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import puppeteer from 'puppeteer-core';
const base=process.env.PASSPORT_BASE||'http://127.0.0.1:3184';
assert(['http://127.0.0.1:3184','https://dydd-online-school-sandbox-2.vercel.app'].includes(base));
const tag=base.startsWith('https')?'hosted':'local',out='outputs/passport-rebuild-20261218';
const manifest=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/workspace/outputs/passport-collection-20261218/manifest.json'));
// The first approved stamp was subsequently corrected from DYD to DYDD.
manifest[0].title='DYDD Journey Started';
manifest[0].variants.find(v=>v.style===3).sha256='3e33428ae93fe0a607b5043410a119373c48f2c7a4ae0bda26a0cbe95d026a97';
for(const badge of manifest){const v=badge.variants.find(v=>v.style===3);assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public/brand/passport-ink/'+v.path.split('/').at(-1))).digest('hex'),v.sha256)}
const proxy=base.startsWith('https')&&process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const browser=await puppeteer.launch({executablePath:'/tmp/chromium',headless:true,acceptInsecureCerts:true,args:['--no-sandbox','--disable-dev-shm-usage',...(proxy?['--proxy-server='+proxy.origin]:[])]});
const errors=[],writes=[],checks=[];
try {
 const jar=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/workspace/.secrets/fruitful-owner-qa-session.json')).cookies;
 await browser.setCookie(...jar.map(c=>({name:c.name,value:c.value,url:base,path:'/',httpOnly:true,secure:base.startsWith('https'),sameSite:'Lax'})));
 const page=await browser.newPage();if(proxy)await page.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 page.on('pageerror',e=>errors.push(String(e)));await page.setRequestInterception(true);page.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method())){writes.push(new URL(r.url()).pathname);return r.abort()}return r.continue()});
 const click=async text=>{const b=await page.evaluateHandle(t=>[...document.querySelectorAll('.ranger-passport button')].find(b=>b.textContent.trim()===t),text);assert(b.asElement(),text);await b.asElement().click()};
 for(const width of [1440,768,390,320]) {
  await page.setViewport({width,height:1000,isMobile:width<500,hasTouch:width<500});
  await page.goto(base+'/profile',{waitUntil:'networkidle2',timeout:90000});await page.waitForSelector('#your-profile');
  await page.click('.passport-book-toggle');await page.waitForSelector('.ranger-passport-cover',{visible:true});
  assert.equal((await page.$$('.ranger-passport-cover')).length,1);assert.equal((await page.$$('.ranger-passport-inside')).length,0);
  assert(await page.$eval('.ranger-passport-cover-spread',e=>{const p=e.parentElement.getBoundingClientRect(),r=e.getBoundingClientRect();return Math.abs((r.left+r.right)-(p.left+p.right))<3}));
  await (await page.$('.ranger-passport')).screenshot({path:`${out}/${tag}-cover-${width}.png`});
  await click('Open book');await page.waitForSelector('.passport-intro-copy');
  assert.equal((await page.$$('.passport-badge-button')).length,0);assert.equal((await page.$$('.ranger-passport-page')).length,width>980?2:1);
  assert((await page.$eval('.ranger-passport-spread',e=>e.textContent)).includes('Earned'));
  await (await page.$('.ranger-passport')).screenshot({path:`${out}/${tag}-introduction-${width}.png`});
  if(width<=980){await click('Next');assert((await page.$eval('.ranger-passport-spread',e=>e.textContent)).includes('not a separate assessment'));assert.equal((await page.$$('.passport-badge-button')).length,0);await (await page.$('.ranger-passport')).screenshot({path:`${out}/${tag}-contents-${width}.png`});}
  await click('Next');await page.waitForSelector('.passport-badge-button');
  const seen=new Set();let turns=0;
  while(true){
   const buttons=await page.$$('.passport-badge-button');
   for(const b of buttons){
    const title=await b.$eval('strong',e=>e.textContent);seen.add(title);
    assert(!/\bDYD\b/.test(await page.$eval('.ranger-passport',e=>e.innerText)));
    assert.equal(await b.$eval('img',e=>e.alt),title+' badge');
    const expected=manifest.find(m=>m.title===title).variants.find(v=>v.style===3).path.split('/').at(-1);
    assert((await b.$eval('img',e=>e.getAttribute('src'))).endsWith(expected));
    await page.waitForFunction((el,width)=>el.complete&&el.naturalWidth===width,{},await b.$('img'),title==='DYDD Journey Started'?1254:512);
    await b.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await b.click();await page.waitForSelector('.passport-detail-sheet[open]');
    assert.equal(await page.$eval('.passport-detail-sheet h3',e=>e.textContent),title);
    const text=await page.$eval('.passport-detail-sheet',e=>e.textContent);assert(text.includes('Earn it by')&&text.includes('Connected to'));
    if(title==='DesignPD')assert(text.includes('no separate DesignPD assessment'));
    assert((await page.$eval('.passport-sheet-body img',e=>e.getAttribute('src'))).endsWith(expected));
    if(title==='DYDD Journey Started')await page.screenshot({path:`${out}/${tag}-corrected-first-detail-${width}.png`});
    if(title==='DesignID')await page.screenshot({path:`${out}/${tag}-badge-detail-${width}.png`});
    await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.passport-detail-sheet').open);assert(await b.evaluate(e=>document.activeElement===e));
   }
   if(turns===0)await (await page.$('.ranger-passport')).screenshot({path:`${out}/${tag}-badges-${width}.png`});
   if(await page.$eval('.ranger-passport-nav button:last-child',e=>e.disabled))break;
   await click('Next');assert(++turns<25);
  }
  assert(seen.has('DYDD Journey Started')&&!seen.has('DYD Journey Started'));
  assert(!/\bDYD\b/.test(await page.$eval('.ranger-passport',e=>e.innerText)));
  assert(seen.has('DesignID Course')&&seen.has('Niche Declared')&&seen.has('DesignPD Course'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  while(!await page.$eval('.ranger-passport-nav button:first-child',e=>e.disabled))await click('Previous');
  assert(await page.$('.ranger-passport-cover'));checks.push(`${width}px: centered single cover, intro before badge pages, all ${seen.size} visible identities matched, complete pagination, native details/Escape/focus, no overflow`);console.log(checks.at(-1));
 }
 assert.equal(errors.length,0,errors.join('\n'));assert.equal(writes.length,0,writes.join('\n'));checks.push('21 approved source asset hashes match, including corrected DYDD first stamp; zero runtime errors or non-read requests');
 fs.writeFileSync(`${out}/${tag}-qa.json`,JSON.stringify({status:'PASS',base,checks,errors,writes},null,2));
}finally{await browser.close()}
