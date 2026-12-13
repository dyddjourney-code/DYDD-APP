import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const base=process.env.QA_BASE||'http://127.0.0.1:3168',prefix=process.env.QA_PREFIX||'local',out='outputs/chapel-visibility-20261213';
fs.mkdirSync(out,{recursive:true});
const proxy=base.startsWith('https')&&process.env.HTTPS_PROXY?new URL(process.env.HTTPS_PROXY):null;
const b=await puppeteer.launch({executablePath:await chromium.executablePath(),args:[...chromium.args.filter(x=>x!=='--single-process'),'--disable-gpu',...(proxy?['--proxy-server='+proxy.origin,'--ignore-certificate-errors']:[])],headless:true});
const results=[],errors=[];let writes=0;
const names={station:'Ranger Station',desk:'Ranger Desk',classroom:'Discovery Center',fireside:'Fireside'};
async function swipe(p,from,to,y){const c=await p.createCDPSession();await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:from,y}]});for(let k=1;k<=10;k++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from+(to-from)*k/10,y}]});await new Promise(r=>setTimeout(r,18));}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await new Promise(r=>setTimeout(r,450));await c.detach();}
async function reveal(p,e,w,h){if(w>=701){await e.evaluate(e=>e.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'}));return;}for(let k=0;k<12;k++){const r=await e.boundingBox();if(r.x>4&&r.x+r.width<w-4&&r.y>0&&r.y+r.height<h)return;const right=r.x<w/2;await swipe(p,right?50:w-50,right?w-50:50,Math.min(h-70,330));}assert.fail('native pan did not reveal marker');}
try {
 for(const [w,h] of [[1440,1000],[390,844],[320,844],[844,390]]) {
  const p=await b.newPage();if(proxy?.username)await p.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
  await p.setViewport({width:w,height:h,hasTouch:w<1000,isMobile:w<500});p.on('pageerror',e=>errors.push(e.message));
  await p.setRequestInterception(true);p.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method())){writes++;return r.abort()}r.continue()});
  for(const scene of Object.keys(names)) {
   await p.goto(base+'/base-camp?scene='+scene,{waitUntil:'networkidle2'});
   await p.waitForSelector('[data-chapel-marker]',{visible:true});await p.waitForFunction(()=>document.querySelector('[data-stop]')?.dataset.ready==='true');
   const count=scene==='desk'?2:1;assert.equal(await p.$$eval('[data-chapel-marker]',es=>es.length),count);
   await p.screenshot({path:`${out}/${prefix}-${w}-${scene}-initial.jpg`,quality:90});
   for(let mount=0;mount<count;mount++){
    const selector=`[data-chapel-marker="${scene}"][data-chapel-mount="${mount}"]`;
    let e=await p.$(selector);await reveal(p,e,w,h);const r=await e.boundingBox();assert(r);
    assert(await e.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h)}),'native marker hit ownership');
    assert.equal(await e.evaluate(e=>getComputedStyle(e).animationName),'none');
    await p.screenshot({path:`${out}/${prefix}-${w}-${scene}-${mount}.jpg`,quality:90});
    fs.writeFileSync(`${out}/${prefix}-${w}-${scene}-${mount}-bounds.json`,JSON.stringify(r));
    await new Promise(r=>setTimeout(r,200));await e.evaluate(e=>e.scrollIntoView({block:"nearest",inline:"center",behavior:"instant"}));await new Promise(r=>setTimeout(r,200));const hitbox=await e.boundingBox();assert(await e.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h)}),"post-capture native hit ownership");if(w<1000)await p.touchscreen.tap(hitbox.x+hitbox.width/2,hitbox.y+hitbox.height/2);else await e.click();
    await p.waitForSelector('[data-chapel]');assert.equal(await p.$eval('#adventure-title',e=>e.textContent),'Chapel');assert.equal(new URL(p.url()).searchParams.get('scene'),'chapel');
    const image=await p.$eval('[data-chapel] img',async im=>{await im.decode();return{src:im.getAttribute('src'),w:im.naturalWidth,h:im.naturalHeight}});assert.equal(image.w,1672);assert.equal(image.h,941);assert.equal(image.src,'/brand/chapel/chapel-scene.png');
    assert.equal(await p.$eval('[data-stop]',e=>e.getAnimations({subtree:true}).length),0,'chapel stays static including entry');
    await p.screenshot({path:`${out}/${prefix}-${w}-chapel-from-${scene}-${mount}.jpg`,quality:90});
    if(w<500){const start=await p.$eval('[data-chapel]',e=>e.scrollLeft);await swipe(p,w-50,50,400);assert.notEqual(await p.$eval('[data-chapel]',e=>e.scrollLeft),start,'native chapel pan');}
    const back=await p.$('[data-chapel] button');const br=await back.boundingBox();assert(br.y>=0&&br.y+br.height<=h,'return fully visible');assert((await back.evaluate(e=>e.textContent)).includes(names[scene]));
    await back.click();await p.waitForSelector(selector);
    await p.focus(selector);await p.keyboard.press('Enter');await p.waitForSelector('[data-chapel]');await p.goBack();await p.waitForSelector(selector);
    results.push({w,h,scene,mount,nativeMouseOrTouch:true,nativePhonePan:w<500,keyboard:true,return:true,browserBack:true,originalChapel:true,static:true});console.log('PASS',w,scene,mount);
   }
  }
  await p.goto(base+'/base-camp?scene=chapel',{waitUntil:'networkidle2'});await p.reload({waitUntil:'networkidle2'});await p.waitForSelector('[data-chapel]');await p.click('[data-chapel] button');await p.waitForSelector('[data-chapel-marker="station"]');
  await p.close();
 }
 assert.deepEqual(errors,[]);assert.equal(writes,0);
 const p=await b.newPage();if(proxy?.username)await p.authenticate({username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)});
 for(const path of ['/brand/chapel/chapel-scene.png','/brand/chapel/marker.png','/brand/chapel/marker-bronze.png']){const r=await p.goto(base+path);assert.equal(crypto.createHash('sha256').update(await r.buffer()).digest('hex'),crypto.createHash('sha256').update(fs.readFileSync('public'+path)).digest('hex'),path+' byte fidelity');}
 await p.close();
}finally{await b.close();fs.writeFileSync(`${out}/${prefix}-qa.json`,JSON.stringify({results,errors,writes},null,2));}
