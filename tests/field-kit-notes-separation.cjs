/** Pure render fixtures only: no server/database calls, saves or email. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const link = ({children, ...props}) => React.createElement('a', props, children);
const trails = ['designid','spiritual-gifts','fruitlife-360','designpd'].map(id=>({id,name:id,courseSlug:id==='designid'?'designid-foundations':id==='spiritual-gifts'?'spiritual-gifts-service':id==='designpd'?'designpd-alignment':'fruitlife-360-formation',courseHref:'/courses/'+id,assessmentHref:'/assessment/'+id,signpost:'/sign.png',description:'Assessment trail'}));
const notesTrails = [{id:'dydd-journey',name:'Journey',courseSlug:'discover-your-divine-design',courseHref:'/journey'},...trails];
function load(file) {
 const module={exports:{}};
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 const mocks={
  'next/link':{__esModule:true,default:link},
  '@/lib/trails/catalog':{trailDefinitions:trails},
  '@/lib/trails/course-origin':{withCourseOrigin:href=>href},
  '@/lib/review/heather':{withReviewQuery:href=>href},
  '@/lib/environment':{isSandbox:()=>true},
  '@/lib/commerce/test-billing-config':{testBillingEnabled:()=>false},
  '@/components/assessment-timing-status':{AssessmentTimingStatus:()=>null},
  '@/components/designpd-trail-offer':{DesignPdTrailOffer:()=>null},
  './field-notes-catalog':{fieldNotesTrails:notesTrails},
  './field-notes-summary.module.css':{__esModule:true,default:{}},
 };
 vm.runInNewContext(code,{module,exports:module.exports,require:id=>id in mocks?mocks[id]:require(id)}, {filename:file});
 return module.exports;
}
const {FieldKitCollection}=load('components/field-kit-collection.tsx');
const artifacts=[1,2].map(n=>({id:'snapshot-'+n,completedAt:`2026-12-0${n}`,title:'Saved result '+n,experienceSlug:'designid-foundations',action:'View snapshot',href:'/api/artifacts/snapshot-'+n+'/download?view=snapshot',pdfHref:'/api/artifacts/snapshot-'+n+'/download?download=1',detail:'Completed fixture',logo:'/icon.png',meta:[['Completed','Date '+n],['Architect','17.5 original points']]}));
const before=JSON.stringify(artifacts);
for(const journal of [false,true]) {
 const html=renderToStaticMarkup(React.createElement(FieldKitCollection,{artifacts,journal}));
 assert.doesNotMatch(html,/Review my reflections|discussion reminders|personal workbook|scene=fieldnotes|href="\/gear"|Continue course|Course Resources/i);
 for(const item of artifacts) {assert.ok(html.includes(item.href.replaceAll('&','&amp;')));assert.ok(html.includes(item.pdfHref));}
 assert.ok(html.includes('Assessment history (1)'));
 if(journal)assert.ok(html.includes('17.5 original points'));
}
assert.equal(JSON.stringify(artifacts),before,'render must not modify saved results');
const {FieldNotesTrailSummary}=load('components/field-notes-trail-summary.tsx');
for(const trail of notesTrails) {
 const rounds=[{course_slug:trail.courseSlug,started_at:'2026-12-01'}];
 const html=renderToStaticMarkup(React.createElement(FieldNotesTrailSummary,{trailId:trail.id,rounds,signedIn:true}));
 assert.doesNotMatch(html,/\/api\/artifacts|Download PDF|saved assessment|Retake|assessment timing|17.5 original points/i);
 assert.ok(html.includes(`/field-kit/reflections/${trail.courseSlug}?notes=1`));
 assert.ok(html.includes(`${trail.courseHref}?scene=classroom&amp;map=open`));
 assert.ok(html.includes('1 dated reflection round'));
 assert.equal(rounds[0].started_at,'2026-12-01');
}
const page=fs.readFileSync('app/field-kit/page.tsx','utf8');
assert.ok(page.indexOf('if (rawParams?.notes === "1")') < page.indexOf('const assessmentReport ='));
assert.equal((page.match(/from\("reflection_rounds"\)/g)||[]).length,1,'only notebook branch reads reflection rounds');
const notesCss=fs.readFileSync('app/field-kit/reflections/[courseSlug]/reflection-notes.module.css','utf8');
for (const boundary of ['.reflection-report-link','.journey-assessment-sources','.reflection-history article > small']) assert.ok(notesCss.includes(boundary));
const workbookRoute=fs.readFileSync('app/field-kit/reflections/[courseSlug]/page.tsx','utf8');
assert.ok(workbookRoute.includes('<ReflectionWorkbook />'));
assert.ok(workbookRoute.includes('?scene=classroom&map=open'));
console.log('PASS: Kit/Notes render separation, original score/download preservation, five-course map-open returns; no writes.');
