/** Real empty-browser Sandbox2 course review; no owner cookie or mocked course APIs.
 * ANON_BASE=http://localhost:3158 or canonical Sandbox2; ANON_OUT=absolute evidence dir.
 */
import fs from 'node:fs';import assert from 'node:assert/strict';import puppeteer from 'puppeteer-core';import chromium from '@sparticuz/chromium';
const base=process.env.ANON_BASE||'http://localhost:3158',out=process.env.ANON_OUT;
assert(['http://localhost:3158','https://dydd-online-school-sandbox-2.vercel.app'].includes(base));assert(out);fs.mkdirSync(out,{recursive:true});
const inventory=JSON.parse(fs.readFileSync('docs/evidence/trail-world-20261209/working-inventory.json'));
const routes=['/journey','/courses/designid-foundations','/courses/designpd-alignment','/courses/spiritual-gifts-service','/courses/fruitlife-360-formation'];
const proxy=process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const browser=await puppeteer.launch({headless:true,executablePath:await chromium.executablePath(),args:[...chromium.args.filter(x=>x!=='--single-process'),...(proxy?['--proxy-server='+proxy.origin,'--proxy-bypass-list=localhost;127.0.0.1','--ignore-certificate-errors']:[])]});
const receipt={base,startedAt:new Date().toISOString(),checks:[],writes:[],courseApiRequests:[],errors:[],limits:'Native Chromium desktop and touch emulation. Anonymous APIs are real, not mocked. Browser denies unexpected mutation requests; explicit anonymous POST probes are sent only to the review-rejecting progress/reflection endpoints. No account, report, email, payment or progress creation.'};
async function clickVisible(p,pattern){for(const b of await p.$$('button')){if(await b.evaluate((e,source)=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled&&new RegExp(source,'i').test(e.textContent.trim())},pattern)){await b.evaluate(e=>e.scrollIntoView({block:'center'}));await b.click();return true}}return false}
try{
 for(const width of [1280,390]){
 const context=await browser.createBrowserContext(),p=await context.newPage();if(proxy?.username)await p.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 await p.setViewport({width,height:width<700?844:1000,isMobile:width<700,hasTouch:width<700});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 p.on('pageerror',e=>receipt.errors.push(e.message));await p.setRequestInterception(true);p.on('request',r=>{const u=new URL(r.url());if(u.pathname.startsWith('/api/course-'))receipt.courseApiRequests.push({method:r.method(),path:u.pathname});if(!['GET','HEAD','OPTIONS'].includes(r.method())){receipt.writes.push({method:r.method(),path:u.pathname});return r.abort()}return r.continue()});
 assert.equal((await context.cookies()).length,0);
 // Real Trails book entry and its actual link, not a privileged direct URL.
 await p.goto(base+'/base-camp?scene=classroom&book=open',{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForSelector('[data-course-book]',{visible:true,timeout:45000});
 await p.evaluate(()=>{for(const key of ['dydd-journey-position','dydd-course-designid-foundations','dydd-course-designpd-alignment','dydd-course-spiritual-gifts-service','dydd-course-fruitlife-360-formation'])localStorage.setItem(key,'preserve-real-learner-bookmark')});
 await p.click('[data-course-tab="discover-your-divine-design"]');
 await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:90000}),p.click('[data-course-link="discover-your-divine-design"]')]);
 assert.equal(new URL(p.url()).pathname,'/journey');receipt.checks.push({case:'empty-browser actual Trails book → Journey',width,pass:true});
 for(const route of routes){
 if(new URL(p.url()).pathname!==route)await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:90000});
 assert.equal(new URL(p.url()).pathname,route,'No login redirect');
 await p.waitForFunction(()=>document.body.innerText.includes('Course review · Explore every lesson'),{timeout:45000});
 await p.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.disabled&&/^(Continue with|Start)/i.test(e.textContent.trim())}),{timeout:45000});
 assert(await clickVisible(p,'^(Continue with|Start)'));
 await p.waitForSelector('.journey-active-lesson h2',{visible:true,timeout:45000});
 const first=await p.$eval('.journey-active-lesson h2',e=>e.textContent.trim());
 await p.waitForFunction(()=>[...document.querySelectorAll('.course-completion-controls button')].some(e=>!e.disabled&&e.textContent.startsWith('Next for review:')),{timeout:30000});
 const n=await p.$('.course-completion-controls button');await n.evaluate(e=>e.scrollIntoView({block:'center'}));await n.click();
 await p.waitForFunction(t=>{const title=document.querySelector('.journey-active-lesson h2')?.textContent.trim();return title&&title!==t || !title&&[...document.querySelectorAll('button')].some(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.disabled&&/^(Continue with|Start)/i.test(e.textContent.trim())})},{timeout:30000},first);
 if(!await p.$('.journey-active-lesson h2'))await clickVisible(p,'^(Continue with|Start)');

 await p.waitForFunction(t=>Boolean(document.querySelector('.journey-active-lesson h2')?.textContent.trim()) && document.querySelector('.journey-active-lesson h2')?.textContent.trim()!==t,{timeout:30000},first);
 const second=await p.$eval('.journey-active-lesson h2',e=>e.textContent.trim());
 const before=await p.evaluate(()=>({cookies:document.cookie,overflow:document.documentElement.scrollWidth>innerWidth}));
 assert(!before.overflow,'No viewport overflow');
 assert(await p.evaluate(()=>['dydd-journey-position','dydd-course-designid-foundations','dydd-course-designpd-alignment','dydd-course-spiritual-gifts-service','dydd-course-fruitlife-360-formation'].every(key=>localStorage.getItem(key)==='preserve-real-learner-bookmark')),'Learner browser bookmarks are unchanged');
 await p.screenshot({path:out+'/'+width+'-'+route.split('/').pop()+'.png'});
 // Open actual reflection editor if this lesson has one; type without persistence.
 let input=await p.$('.journey-active-lesson textarea');
 if(!input){await clickVisible(p,'^Add reflection$');input=await p.$('.journey-active-lesson textarea')}
 if(input&&!await input.evaluate(e=>e.disabled))await input.type('Anonymous review only — never saved.');
 assert(await clickVisible(p,'^Previous'));
 await p.waitForFunction(t=>{const title=document.querySelector('.journey-active-lesson h2')?.textContent.trim();return title===t || !title&&[...document.querySelectorAll('button')].some(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.disabled&&/^(Continue with|Start)/i.test(e.textContent.trim())})},{timeout:30000},first);
 if(!await p.$('.journey-active-lesson h2'))await clickVisible(p,'^(Continue with|Start)');

 await p.waitForFunction(t=>document.querySelector('.journey-active-lesson h2')?.textContent.trim()===t,{timeout:30000},first);
 await p.reload({waitUntil:'domcontentloaded',timeout:90000});assert.equal(new URL(p.url()).pathname,route);
 await p.waitForFunction(()=>document.body.innerText.includes('Course review · Explore every lesson'),{timeout:45000});
 assert.equal((await context.cookies()).filter(c=>c.name.startsWith('sb-')||c.name==='dydd_sandbox_review').length,0);
 console.log('PASS',width,route);receipt.checks.push({case:'anonymous entry, real Next, Previous, reload, no identity cookie',route,width,first,second,reflectionTyped:!!input,pass:true});
 const course=inventory.find(c=>c.route===route),last=course.modules.at(-1).lessons.at(-1);
 await p.goto(base+route+'?lesson='+encodeURIComponent(last.slug),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>[...document.querySelectorAll('button')].some(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.disabled&&/^(Continue with|Start)/i.test(e.textContent.trim())}),{timeout:45000});
 assert(await clickVisible(p,'^(Continue with|Start)'));
 await p.waitForFunction(t=>document.querySelector('.journey-active-lesson h2')?.textContent.trim()===t,{timeout:30000},last.title);
 receipt.checks.push({case:'last lesson deep link is open without progress or report',route,width,lesson:last.slug,pass:true});

 }
 // Private account and assessment boundaries remain unavailable to anonymous review.
 for(const route of ['/profile','/field-kit','/designid']){await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:90000});assert.notEqual(new URL(p.url()).pathname,route);receipt.checks.push({case:'private destination still guarded',route,width,destination:new URL(p.url()).pathname,pass:true});}
 await context.close();
 }
 // Real empty-browser same-origin server probes (avoids runtime local proxy transport).
 const probeContext=await browser.createBrowserContext(),probe=await probeContext.newPage();
 if(proxy?.username)await probe.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 await probe.goto(base+'/api/base-camp/arrival',{waitUntil:'domcontentloaded',timeout:90000});
 const apiChecks=await probe.evaluate(async()=>{
  const rows=[];
  for(const endpoint of ['course-progress','course-reflections']){
   const get=await fetch('/api/'+endpoint+'?courseSlug=designid-foundations');const data=await get.json();
   const post=await fetch('/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({courseSlug:'designid-foundations',action:endpoint==='course-progress'?'complete-lesson':'ensure-round',lessonSlug:'welcome-to-designid'})});
   rows.push({endpoint,get:get.status,post:post.status,signedIn:data.signedIn,records:(data.completed||data.rounds).length,details:(data.awards||data.entries).length});
  }
  const profile=await fetch('/api/profile');return {rows,profileStatus:profile.status};
 });
 for(const row of apiChecks.rows){assert.equal(row.get,200);assert.equal(row.signedIn,false);assert.equal(row.records,0);assert.equal(row.details,0);assert.equal(row.post,401);receipt.checks.push({case:'real API anonymous empty read and write denied',...row,pass:true});}
 assert.equal(apiChecks.profileStatus,401);receipt.checks.push({case:'real private profile API still denies anonymous',status:apiChecks.profileStatus,pass:true});
 await probeContext.close();
 assert.deepEqual(receipt.errors,[]);assert.deepEqual(receipt.writes,[]);assert.deepEqual(receipt.courseApiRequests,[]);receipt.status='PASS';
}catch(e){receipt.status='FAIL';receipt.error=e.stack;console.error(e.stack);process.exitCode=1}
finally{receipt.finishedAt=new Date().toISOString();fs.writeFileSync(out+'/qa.json',JSON.stringify(receipt,null,2));await browser.close();console.log(JSON.stringify({status:receipt.status,checks:receipt.checks.length,writes:receipt.writes,courseApiRequests:receipt.courseApiRequests,error:receipt.error}));}
