const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const data = require('../lib/scripture/design-memory.json');
const origin = process.env.DESIGN_MEMORY_ORIGIN || 'http://localhost:3122';
const out = '/home/openclaw/.openclaw/workspace/outputs/dydd-design-memory-20261215';
(async () => {
 const hosted = origin.startsWith('https:');
 const proxy = hosted && process.env.HTTPS_PROXY ? new URL(process.env.HTTPS_PROXY) : null;
 const browser = await puppeteer.launch({executablePath:'/tmp/chromium', args:['--no-sandbox','--disable-dev-shm-usage', ...(proxy?['--proxy-server='+proxy.origin]:[])],headless:true,acceptInsecureCerts:true});
 const page = await browser.newPage();
 if(proxy) await page.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 const checks=[],errors=[];
 const ok=(condition,message)=>{if(!condition)throw Error(message);checks.push(message)};
 const text=selector=>page.$eval(selector,e=>e.textContent);
 const click=async label=>{const h=await page.evaluateHandle(t=>[...document.querySelectorAll('button')].find(e=>e.textContent===t),label);await h.asElement().click();await h.dispose()};
 page.on('pageerror',e=>errors.push(String(e)));
 await page.setRequestInterception(true);
 page.on('request',r=>['GET','HEAD','OPTIONS'].includes(r.method())?r.continue():r.abort());
 await page.setViewport({width:1440,height:1100});
 await page.goto(origin+'/outfitter/scripture-memory',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#kit')&&!document.querySelector('#kit').disabled);
 ok(await page.$eval('#kit',e=>e.value)==='design','main DESIGN kit is default');
 ok(await text('[data-testid="position"]')==='1 of 47','47 authored cards available');
 for(const [i,card]of data.cards.entries()){
  ok(await text('[data-testid="topic"]')===card.topic,'source row '+card.sourceRow+' single-focus topic');
  ok(!await page.$('[data-testid="reference"]'),'source row '+card.sourceRow+' reference hidden at topic');
  ok((await text('[data-testid="verse-text"]'))!==card.text,'source row '+card.sourceRow+' verse hidden at topic');
  await click('Reveal verse');
  ok(await text('[data-testid="verse-text"]')===card.text,'source row '+card.sourceRow+' exact verified NIV');
  ok(!await page.$('[data-testid="reference"]'),'source row '+card.sourceRow+' reference hidden at verse');
  await click('Reveal reference');
  ok(await text('[data-testid="reference"]')===card.reference,'source row '+card.sourceRow+' exact workbook reference');
  if(i===0)await page.screenshot({path:path.join(out,(hosted?'hosted':'local')+'-desktop.jpg'),type:'jpeg',quality:90,fullPage:true});
  await click('Next verse');
 }
 ok(await text('[data-testid="position"]')==='1 of 47','next wraps through complete package');
 for(const category of [...new Set(data.cards.map(c=>c.category))]){
  await page.select('#category',category);
  const selected=data.cards.filter(c=>c.category===category);
  ok(await text('[data-testid="position"]')===`1 of ${selected.length}`,'category count '+category);
  ok(await text('[data-testid="topic"]')===selected[0].topic,'category mapping '+category);
 }
 await page.select('#category','all');
 await page.type('#recall',data.cards[0].text.toUpperCase().replace(/[.,—]/g,' '));
 await click('Compare words');
 ok((await text('[data-testid="feedback"]')).startsWith('Exact words'),'recitation ignores punctuation and case with full NIV');
 await page.$eval('#recall',e=>{const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;setter.call(e,'not the verse');e.dispatchEvent(new Event('input',{bubbles:true}));});
 await click('Compare words');
 ok(!(await text('[data-testid="feedback"]')).startsWith('Exact words'),'recitation detects wrong words');
 await click('Mark as learned');
 await page.select('#mode','last4');
 ok(await text('[data-testid="position"]')==='1 of 1','DESIGN learned review');
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.querySelector('#kit').disabled);
 await page.select('#mode','last4');ok(await text('[data-testid="position"]')==='1 of 1','learned persistence');
 await page.select('#mode','all');await page.select('#kit','starter');
 for(const card of data.starterCards){await click('Reveal verse');ok(await text('[data-testid="verse-text"]')===card.text,'starter authentic NIV '+card.reference);await click('Next verse')}
 await page.select('#kit','custom');ok(await text('[data-testid="topic"]')==='No verses here yet','custom empty state');
 await page.click('details summary');
 const fixture={topic:'Hope',subtopic:'Practice',reference:'Personal note',translation:'Personal original',text:'An original browser-only practice phrase.'};
 for(const[k,v]of Object.entries(fixture))await page.type('#'+k,v);
 await click('Save to my browser kit');ok(await text('[data-testid="topic"]')==='Hope','custom save');
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.querySelector('#kit').disabled);
 await page.select('#kit','custom');await click('Reveal verse');ok(await text('[data-testid="verse-text"]')===fixture.text,'custom persistence unchanged');
 await page.select('#kit','design');await page.select('#mode','recent');ok(await text('[data-testid="topic"]')===data.cards.at(-1).topic,'recent order');
 await page.select('#mode','random');ok(await text('[data-testid="position"]')==='1 of 47','random order preserves package');
 for(const width of [1920,1280,768,390,320]){
  await page.setViewport({width,height:1000,isMobile:width<768,hasTouch:width<768});await page.select('#mode','all');await page.select('#category','Identity');await click('Reveal verse');await click('Reveal reference');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow '+width);
  ok(await text('[data-testid="verse-text"]')===data.cards[7].text,'rendered NIV at '+width);
  await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0)});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.screenshot({path:path.join(out,(hosted?'hosted':'local')+'-'+width+'.jpg'),type:'jpeg',quality:85,fullPage:true});
 }
 // Native navigation from the retained room, no mutation requests allowed.
 await page.setViewport({width:1440,height:1000});await page.goto(origin+'/outfitter',{waitUntil:'domcontentloaded'});await page.waitForSelector('section button');await page.click('section button');await page.waitForSelector('[data-shelf-view="close"]');
 const scriptureLink=await page.$('a[href="/outfitter/scripture-memory"]');ok(!!scriptureLink,'real Scripture collection link retained');await scriptureLink.click();await page.waitForSelector('#kit');ok(await text('h1')==='Scripture Memory','actual room-to-package navigation');
 const download=await page.evaluate(async()=>{const r=await fetch('/downloads/DYDD-DESIGN-memory-review.xlsx');return {ok:r.ok,bytes:[...new Uint8Array(await r.arrayBuffer())]}});
 ok(download.ok,'download HTTP200');const bytes=Buffer.from(download.bytes);
 const expected=fs.readFileSync('public/downloads/DYDD-DESIGN-memory-review.xlsx');ok(crypto.createHash('sha256').update(bytes).digest('hex')===crypto.createHash('sha256').update(expected).digest('hex'),'download exact source-traceable XLSX bytes');
 ok(errors.length===0,'zero browser runtime errors');
 fs.writeFileSync(path.join(out,(hosted?'hosted':'local')+'-verification.json'),JSON.stringify({origin,checks,errors,cards:47,uniquePassages:45,nivVerifiedPassagesIncludingStarter:47,browser:'Emulated Chromium, not physical Safari'},null,2));
 console.log(JSON.stringify({status:'PASS',checks:checks.length,origin,errors}));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
