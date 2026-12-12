import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const base=process.env.QA_BASE||'http://127.0.0.1:3166',prefix=process.env.QA_PREFIX||'local',out='outputs/chapel-navigation-20261212';
const proxy=base.startsWith('https')&&process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const b=await puppeteer.launch({executablePath:await chromium.executablePath(),args:[...chromium.args.filter(x=>x!=='--single-process'),'--disable-gpu',...(proxy?['--proxy-server='+proxy.origin,'--ignore-certificate-errors']:[])],headless:true});
const results=[],errors=[];let writes=0;
try {
 for(const [w,h] of [[1440,1000],[390,844],[320,844],[844,390]]) {
  const p=await b.newPage();if(proxy?.username)await p.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
  await p.setViewport({width:w,height:h,hasTouch:w<1000,isMobile:w<500});p.on('pageerror',e=>errors.push(e.message));
  await p.setRequestInterception(true);p.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method())){writes++;return r.abort()}r.continue()});
  for(const scene of ['station','desk']) {
   await p.goto(base+'/base-camp?scene='+scene,{waitUntil:'networkidle2'});
   await p.waitForSelector('[data-chapel-marker]',{visible:true});await p.waitForFunction(()=>document.querySelector('[data-stop]')?.dataset.ready==='true');
   const e=await p.$('[data-chapel-marker]');await e.evaluate(e=>e.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'}));
   await new Promise(r=>setTimeout(r,200));const r=await e.boundingBox();assert(r);
   assert(await e.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h)}),'native marker hit ownership');
   await p.screenshot({path:`${out}/${prefix}-${w}-${scene}.jpg`,quality:90});
   fs.writeFileSync(`${out}/${prefix}-${w}-${scene}-marker-bounds.json`,JSON.stringify(r));
   // Viewport captures can fire resize; restore the native pan before hit-testing.
   await e.evaluate(e=>e.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'}));
   const hitbox=await e.boundingBox();if(w<1000)await p.touchscreen.tap(hitbox.x+hitbox.width/2,hitbox.y+hitbox.height/2);else await e.click();
   await p.waitForSelector('[data-chapel]');assert.equal(await p.$eval('#adventure-title',e=>e.textContent),'Chapel');assert(new URL(p.url()).searchParams.get('scene')==='chapel');
   const image=await p.$eval('[data-chapel] img',async im=>{await im.decode();return{src:im.getAttribute('src'),w:im.naturalWidth,h:im.naturalHeight}});assert.equal(image.w,1672);assert.equal(image.h,941);assert.equal(image.src,'/brand/chapel/chapel-scene.png');
   assert.equal(await p.$$eval('[data-chapel] video,[data-chapel] [data-candlelight],[data-chapel] [data-lamp-emission]',e=>e.length),0);
   assert.equal(await p.$eval('[data-stop]',e=>e.getAnimations({subtree:true}).length),0,'chapel stays static including entry');
   await p.screenshot({path:`${out}/${prefix}-${w}-chapel-from-${scene}.jpg`,quality:90});
   if(w<500){const c=await p.createCDPSession();const start=await p.$eval('[data-chapel]',e=>e.scrollLeft);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:280,y:400}]});for(let k=1;k<=10;k++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:280-180*k/10,y:400}]});await new Promise(r=>setTimeout(r,20));}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await new Promise(r=>setTimeout(r,200));assert((await p.$eval('[data-chapel]',e=>e.scrollLeft))!==start,'native touch pans chapel');await c.detach();}
   const back=await p.$('[data-chapel] button');const br=await back.boundingBox();assert(br.y>=0&&br.y+br.height<=h,'return fully visible');assert((await back.evaluate(e=>e.textContent)).includes(scene==='desk'?'Ranger Desk':'Ranger Station'));
   await back.click();await p.waitForSelector(`[data-chapel-marker="${scene}"]`);
   await p.focus('[data-chapel-marker]');await p.keyboard.press('Enter');await p.waitForSelector('[data-chapel]');
   await p.goBack();await p.waitForSelector(`[data-chapel-marker="${scene}"]`);
   results.push({w,h,scene,nativeMouseOrTouch:true,keyboard:true,return:true,browserBack:true,originalChapel:true,static:true});console.log('PASS',w,scene);
  }
  await p.goto(base+'/base-camp?scene=chapel',{waitUntil:'networkidle2'});await p.waitForSelector('[data-chapel]');await p.reload({waitUntil:'networkidle2'});await p.waitForSelector('[data-chapel]');await p.click('[data-chapel] button');await p.waitForSelector('[data-chapel-marker="station"]');
  await p.close();
 }
 assert.deepEqual(errors,[]);assert.equal(writes,0);
 // Asset bytes on hosted/local HTTP are the same originals, not mockup windows.
 const p=await b.newPage();if(proxy?.username)await p.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 for(const path of ['/brand/chapel/chapel-scene.png','/brand/chapel/marker.png']){const r=await p.goto(base+path);const got=crypto.createHash('sha256').update(await r.buffer()).digest('hex');const want=crypto.createHash('sha256').update(fs.readFileSync('public'+path)).digest('hex');assert.equal(got,want,path+' byte fidelity');}
 await p.close();
}finally{await b.close();fs.writeFileSync(`${out}/${prefix}-qa.json`,JSON.stringify({results,errors,writes},null,2));}
