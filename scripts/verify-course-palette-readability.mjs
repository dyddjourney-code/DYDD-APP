/** Local, read-only real-content/CSS fixture audit. No server, credentials or learner writes.
 * Exercises every catalog lesson plus all Journey blocks and DesignID authored HTML.
 * This is NOT a full-route/interactions or physical-device test.
 * Run: node scripts/verify-course-palette-readability.mjs [report.json]
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { launchReviewBrowser } from './journey-review-browser.mjs';
import load from './fruitlife-test-load.cjs';
const require=createRequire(import.meta.url), ts=require('typescript'), cache=new Map();
// Render the actual teaching components; no live app/session dependencies.
function component(file) {
 file=path.resolve(file);if(cache.has(file))return cache.get(file);
 const mod={exports:{}};cache.set(file,mod.exports);
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText;
 const req=name=>{
  if(name.endsWith('.module.css'))return {__esModule:true,default:new Proxy({},{get:(_,key)=>`${path.basename(name,'.module.css')}__${String(key)}`})};
  if(name==='@/components/review-aware-link')return {ReviewAwareLink:({children,...props})=>React.createElement('a',props,children)};
  if(name==='@/components/reflection-session')return {ReflectionAnswer:()=>null};
  if(name.startsWith('@/')||name.startsWith('.')){const target=name.startsWith('@/')?path.resolve(name.slice(2)):path.resolve(path.dirname(file),name);if(target.endsWith('.json'))return JSON.parse(fs.readFileSync(target));for(const ext of ['.tsx','.ts'])if(fs.existsSync(target+ext))return component(target+ext);}
  return require(name);
 };
 new Function('require','module','exports',code)(req,mod,mod.exports);return mod.exports;
}
const h=React.createElement, escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const {appearancePalettes}=load('lib/profile/appearance.ts');
const {learningCourses}=load('lib/courses/course-catalog.ts');
const {designIdLessonPresentation}=load('lib/courses/designid-lesson-presentation.ts');
const {dyddMainCourseOutline}=load('lib/journey/dydd-course-outline.ts');
const {JourneyLessonBody}=component('components/journey-lesson-body.tsx');
const {JourneyCareIntroduction}=component('components/journey-care-introduction.tsx');
const {JourneyAppliedCapacity}=component('components/journey-applied-capacity.tsx');
const {DesignIdAuthoredBody}=component('components/designid-authored-body.tsx');
const {personalizeDesignIdAuthored}=load('lib/courses/designid-authored-personalization.ts');
const lessons=[];
function add(slug,title,body){lessons.push({slug,title,body});}
function assessmentBlock(b){if(typeof b==='string')return `<p>${escape(b)}</p>`;if(b.kind==='image')return '';if(b.kind==='list')return `<ul>${b.items.map(x=>`<li>${escape(x)}</li>`).join('')}</ul>`;if(b.kind==='subheading')return `<h4>${escape(b.text)}</h4>`;return `<blockquote class="lesson-scripture-callout">${(Array.isArray(b.text)?b.text:[b.text]).map(x=>`<p>${escape(x)}</p>`).join('')}</blockquote>`;}
for(const c of learningCourses)for(const m of c.modules)for(const l of m.lessons)add(`${c.slug}/${l.slug}`,l.title,`<div class="lesson-source readable-lesson-body">${l.body.map(assessmentBlock).join('')}</div>`);
for(const [slug,l]of Object.entries(designIdLessonPresentation))add(`designid-foundations/${slug}`,slug,renderToStaticMarkup(h(DesignIdAuthoredBody,{bodyHtml:personalizeDesignIdAuthored(l.bodyHtml,null),images:[]})));
for(const m of dyddMainCourseOutline)for(const l of m.units){const Care=l.slug==='what-is-dydd-how-to-c-a-r-e-10'?JourneyCareIntroduction:JourneyLessonBody;add(`journey/${l.slug}`,l.title,`<section class="lesson-source readable-lesson-body">${l.lessonBody?renderToStaticMarkup(h(Care,{blocks:l.lessonBody})):l.teachingBlocks.map(x=>`<p>${escape(x)}</p>`).join('')}</section>`);}
add('journey/applied-capacity-audit','Applied Capacity',renderToStaticMarkup(h(JourneyAppliedCapacity,{scores:{Architect:30,Artisan:25,Shepherd:25,Steward:20}})));
// Explicit regression fixture for a future source's nested inline callout. Content
// remains unmodified; the real HTML's inline foreground/background must be paired.
add('nested-inline-regression','Nested source callout','<section class="lesson-source readable-lesson-body"><div class="designid-semantic-body"><div style="background:white;color:#333"><p style="color:#333"><strong style="color:white">Nested callout</strong></p></div></div></section>');
add('reader-ui-regression','Reader UI','<div class="journey-active-focus"><span>Lesson focus</span></div><section class="companion-audio-card"><div class="companion-audio-content"><h3>Listen</h3><span>Companion</span><details class="companion-transcript" open><summary>Transcript</summary><p>Transcript text</p></details></div></section><section class="personal-walkthrough"><p>Assessment connection</p><dl class="lesson-insight-list"><div><dt>Saved tendency</dt><dd>Connected result</dd></div></dl></section><section class="journey-active-workbook"><label>Reflection<textarea placeholder="Your reflection">Saved text</textarea></label><div class="reflection-answer-actions"><button>Save</button></div><a href="#record">Review reflection</a></section>');
const legacyFiles=['globals.css','field-guide.css','forest.css','game.css','environments.css','destination-rooms.css','course-walkthrough.css'];
const css=legacyFiles.map(f=>fs.readFileSync(`app/${f}`,'utf8')).join('\n')+fs.readFileSync('components/desire-reference-explorer.module.css','utf8').replace(/\.([A-Za-z][\w-]*)/g,'.desire-reference-explorer__$1')+'\n'+fs.readFileSync('app/appearance.css','utf8')+'\n'+fs.readFileSync('app/appearance-surfaces.css','utf8')+'\n'+fs.readFileSync('app/lesson-reading-review.css','utf8')+'\n'+fs.readFileSync('app/appearance-course-lanes.css','utf8');
const report={kind:'real-source static-render CSS audit',limits:'No live routes, save/scoring interactions, physical-device or image-load claims. Actual shared teaching renderers; catalog assessment blocks use their existing markup shape. Reflection controls omitted. No network or learner data.',inventory:{catalog:learningCourses.map(c=>({slug:c.slug,lessons:c.modules.flatMap(m=>m.lessons).length})),designId:Object.keys(designIdLessonPresentation).length,journey:dyddMainCourseOutline.flatMap(m=>m.units).length,total:lessons.length},results:[]};
const browser=await launchReviewBrowser();
try{
 const page=await browser.newPage();await page.setRequestInterception(true);page.on('request',r=>r.abort());
 for(const width of [1280,390])for(const palette of appearancePalettes){
  await page.setViewport({width,height:900});
  const tokens=Object.entries(palette).filter(([k])=>['surface','panel','text','quiet','line','accent'].includes(k)).map(([k,v])=>`--app-${k}:${v}`).join(';');
  await page.setContent(`<html data-appearance-scope="reader" data-appearance="${palette.id}" style="${tokens}"><head><style>${css}</style><style>body{margin:0}.course-cabin{padding:16px}.journey-active-lesson{position:relative!important;inset:auto!important;transform:none!important;width:100%!important;max-width:100%!important;margin:0!important;box-sizing:border-box!important}img{display:none!important}</style></head><body><main class="course-cabin environment-route--journey">${lessons.map(l=>`<article class="journey-active-lesson ${l.slug.includes('design-reflections-and-love')?'journey-design-love-lesson':''}" data-audit-lesson="${escape(l.slug)}"><header><h2>${escape(l.title)}</h2></header>${l.body}</article>`).join('')}</main></body></html>`,{waitUntil:'domcontentloaded'});
  const result=await page.evaluate(()=>{
   const rgb=s=>{const x=s.match(/[\d.]+/g)?.map(Number);if(!x||x.length<3)return null;return [...x.slice(0,3).map(v=>s.startsWith('color(srgb ')?v*255:v),x[3]??1]};
   const lum=c=>c.slice(0,3).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
   function bg(e){if(!e)return [255,255,255,1];const c=rgb(getComputedStyle(e).backgroundColor);if(!c||c[3]===0)return bg(e.parentElement);if(c[3]===1)return c;const p=bg(e.parentElement);return c.slice(0,3).map((x,i)=>x*c[3]+p[i]*(1-c[3])).concat(1);}
   const failures=[];let checked=0;
   for(const e of document.querySelectorAll('article[data-audit-lesson] *')){
    if(![...e.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim()))continue;
    const s=getComputedStyle(e);if(s.display==='none'||!e.getClientRects().length)continue;
    const ink=rgb(s.color);if(!ink)continue;const paper=bg(e),a=lum(ink),b=lum(paper),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),large=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&parseInt(s.fontWeight)>=700),minimum=large?3:4.5;checked++;
    if(ratio<minimum-.01)failures.push({slug:e.closest('[data-audit-lesson]').dataset.auditLesson,tag:e.tagName,text:e.textContent.trim().slice(0,100),ink:s.color,paper,ratio:Math.round(ratio*100)/100,minimum});
   }
   const care=[...document.querySelectorAll('[data-audit-lesson="journey/what-is-dydd-how-to-c-a-r-e-10"] .journey-care-process>section,[data-audit-lesson="journey/what-is-dydd-how-to-c-a-r-e-10"] .journey-care-saving,[data-audit-lesson="journey/what-is-dydd-how-to-c-a-r-e-10"] .journey-care-record')].map(e=>({paper:getComputedStyle(e).backgroundColor,ink:getComputedStyle(e).color}));
   const semanticRows=[...document.querySelectorAll('tr[data-reflection],tr[style*="--reflection-color"]')].map(e=>({name:e.textContent.trim().slice(0,50),paper:getComputedStyle(e.querySelector('th')).backgroundColor,border:getComputedStyle(e.querySelector('th')).borderLeftColor,ink:getComputedStyle(e.querySelector('th')).color}));
   const semantic=[...document.querySelectorAll('[data-capacity-reflection]')].map(e=>({name:e.dataset.capacityReflection,paper:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderLeftColor,ink:getComputedStyle(e.querySelector('h4')).color}));
   return {checked,failures,care,semantic,semanticRows};
  });
  report.results.push({width,palette:palette.id,...result});console.log(width,palette.id,result.checked,'text nodes;',result.failures.length,'contrast failures');
 }
 const baseline=report.results[0].semantic;for(const r of report.results){assert.deepEqual(r.semantic,baseline,'Semantic capacity tint/ink/border invariant');assert.deepEqual(r.semanticRows,report.results.find(b=>b.width===r.width).semanticRows,'All reflection matrix row colors invariant');assert.equal(r.care.length,6,'How to CARE has four process cards plus saving and personal-record notes');}
 const failures=report.results.flatMap(r=>r.failures.map(f=>({width:r.width,palette:r.palette,...f})));report.failures=failures;report.status=failures.length?'FAIL':'PASS';
 if(failures.length)console.error(JSON.stringify(failures.slice(0,35),null,2));
 assert.equal(failures.length,0,'All authored teaching text must meet WCAG AA contrast');
}finally{await browser.close();if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2));}
