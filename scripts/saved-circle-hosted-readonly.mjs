// Read-only hosted QA of existing owner preview. Never logs credential URLs.
import fs from 'node:fs';import assert from 'node:assert/strict';import puppeteer from 'puppeteer-core';import chromium from '@sparticuz/chromium';
process.loadEnvFile('.env.local');const base='https://dydd-online-school-sandbox.vercel.app',key=process.env.DYDD_REVIEW_TOKEN;
const out='/home/openclaw/.openclaw/workspace/outputs/sandbox1-access-20261214';
const response=await fetch(base+'/camp-circle/saved',{redirect:'manual'});assert.equal(response.status,307);const login=new URL(response.headers.get('location'));assert.equal(login.pathname,'/login');assert.equal(login.searchParams.get('next'),'/camp-circle/saved');
for(const path of ['/api/circles','/api/circles?review=new&key=invalid','/api/circles/operations']){const r=await fetch(base+path);assert.equal(r.status,401);}
const r=await fetch(base+'/api/circles?'+new URLSearchParams({review:'new',key}));assert.equal(r.status,200);const rows=await r.json();assert.equal(rows.circles.length,3);
const proxy=process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const browser=await puppeteer.launch({args:[...chromium.args.filter(x=>x!=='--disable-web-security'),...(proxy?[`--proxy-server=${proxy.protocol}//${proxy.hostname}:${proxy.port}`]:[])],executablePath:await chromium.executablePath(),headless:true,acceptInsecureCerts:!!proxy});
try{const page=await browser.newPage(),errors=[];if(proxy)await page.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});page.on('pageerror',e=>errors.push(e.message));
for(const width of [1280,390]){await page.setViewport({width,height:900});try{await page.goto(base+'/camp-circle/my-circles?'+new URLSearchParams({review:'new',key}),{waitUntil:'domcontentloaded',timeout:60000});}catch{throw Error('Saved review navigation failed');}
await page.waitForFunction(()=>document.body.innerText.includes('The J-Dubs'),{timeout:20000});
const body=await page.$eval('body',e=>e.innerText);for(const circle of rows.circles)assert(body.includes(circle.plan.name),'Missing saved Circle');assert(!body.includes('Sign in with your verified email'));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Data'));
await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Data').click());await page.waitForSelector('.group-designid-bars');
await page.screenshot({path:out+'/saved-circles-'+width+'.png',fullPage:false});}
assert.equal(errors.length,0);fs.writeFileSync(out+'/hosted-qa.json',JSON.stringify({savedRouteRequiresLogin:true,nextPreserved:true,anonymousAndForgedDenied:true,savedCircleCount:rows.circles.length,names:rows.circles.map(c=>c.plan.name),desktopPhone:true,realSavedDesignIDVisible:true,pageErrors:errors},null,2));console.log('PASS hosted saved entry/login return, 401 anonymous/forged, three existing Circles, original Data/saved DesignID desktop+phone, no overflow or JS errors; read-only');
}finally{await browser.close();}
