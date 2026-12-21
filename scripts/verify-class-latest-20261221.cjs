// Actual source-module/route checks; --live <private-config.json> reads existing owned rows only.
// Auth boundary is supplied from trusted admin getUserById, NOT a browser session.
// Components are tagged for inspecting the exact server-projected learner props.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),ts=require('typescript');
const root=process.cwd(),live=process.argv.includes('--live');let target,user,requests=[];
const fixture=live?JSON.parse(fs.readFileSync(process.argv[process.argv.indexOf('--live')+1])):null;
const environment={...process.env,NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox',NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF:'atemrshtshxoqnuevvqu',NEXT_PUBLIC_SUPABASE_URL:'https://atemrshtshxoqnuevvqu.supabase.co',NEXT_PUBLIC_SUPABASE_ANON_KEY:'read-only-harness',VERCEL_PROJECT_ID:'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH',DYDD_BILLING_MODE:'test',DYDD_HISTORY_SOURCE_SERVICE_ROLE_KEY:''};
const modules=new Map();
function load(file){
 file=path.resolve(root,file);if(!path.extname(file))file=['.ts','.tsx','.json'].map(ext=>file+ext).find(fs.existsSync)||file;
 if(modules.has(file))return modules.get(file).exports;
 if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file));
 const module={exports:{}};modules.set(file,module);
 const req=name=>{
  if(name==='server-only')return {};
  if(name==='react')return {...require('react'),cache:f=>f};
  if(name==='next/headers')return {headers:async()=>new Headers({host:'dydd-online-school-sandbox-2.vercel.app'})};
  if(name==='next/navigation')return {redirect:href=>{throw Object.assign(Error('redirect'),{href})},notFound:()=>{throw Error('notFound')}};
  if(name==='@/lib/supabase/admin')return {createSupabaseAdminClient:()=>target};
  if(name==='@/lib/supabase/server')return {createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user},error:null})}})};
  if(name.startsWith('@/components/'))return new Proxy({},{get:(_,key)=>Object.assign(()=>null,{displayName:String(key)})});
  if(name.startsWith('@/'))return load(name.slice(2));
  if(name.startsWith('.'))return load(path.resolve(path.dirname(file),name));
  return require(name);
 };
 const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 vm.runInNewContext(source,{module,exports:module.exports,require:req,process:{env:environment},console,URL,URLSearchParams,Headers,Date,fetch,Request,Response,AbortSignal,crypto:require('crypto').webcrypto,Buffer,setTimeout,clearTimeout},{filename:file});return module.exports;
}
const plain=value=>JSON.parse(JSON.stringify(value));
function nodes(tree,predicate,out=[]){if(!tree||typeof tree!=='object')return out;if(Array.isArray(tree)){tree.forEach(v=>nodes(v,predicate,out));return out}if(predicate(tree))out.push(tree);nodes(tree.props?.children,predicate,out);return out}
const nodeOf=(tree,name)=>{const found=nodes(tree,n=>n.type?.displayName===name);assert.equal(found.length,1,name);return found[0].props};
function snapshot(id,type,date,scores={},extra={}){return {id,assessment_type:type,source_submitted_at:date,created_at:date,source:'retained-import',scores,...extra}}
async function regressions(){
 const context=load('lib/assessments/student-context');
 // All assessment types: unordered input, native-null timestamp, later import
 // creation cannot replace a later real completion, invalid source, stable tie.
 for(const type of ['designid','designpd','spiritual_gifts','fruit_360','design_pathways']){
  const rows=[snapshot('old',type,'2026-01-01',{}, {created_at:'2026-12-01'}),snapshot('new',type,null,{}, {created_at:'2026-11-01'})];
  assert.equal(context.latestByAssessment(rows)[0].id,'new');assert.equal(context.latestByAssessment(rows.reverse())[0].id,'new');
  assert.equal(context.latestByAssessment([snapshot('bad-source',type,'not-a-date',{}, {created_at:'2026-12-02'}),...rows])[0].id,'bad-source');
  const ties=['a','b'].map(id=>snapshot(id,type,'2026-12-01'));assert.equal(context.latestByAssessment(ties)[0].id,'b');assert.equal(context.latestByAssessment(ties.reverse())[0].id,'b');
 }
 const id=snapshot('id','designid','2026-01-01',{summary:{Primary:'Shepherd',Secondary:'Steward'},scores:{Architect_Pts:16,Artisan_Pts:19,Shepherd_Pts:43,Steward_Pts:22,Total_Pts:100}});
 const gifts=snapshot('gifts','spiritual_gifts','2026-02-01',{topGifts:[{label:'Exhortation'}]});
 const pd=snapshot('pd','designpd','2026-03-01',{summary:{Primary:'Shepherd'},reportPayload:{Plan_Tendency:'Moderate_Dreamer',Plan_Descriptor:'Retained exact report cell'}});
 const all=[id,gifts,pd,...[id,gifts,pd].map(s=>({...s,id:s.id+'-draft',source_submitted_at:'2026-12-21',scores:{...s.scores,status:'draft'}}))];
 const projected=await load('lib/trails/course-assessment-report').courseAssessmentReport({all,latest:context.latestByAssessment(all)},{id:'offline'});
 assert.deepEqual(plain(projected.latest.map(s=>s.id)).sort(),['gifts','id','pd']);assert.equal(projected.all,all);
 assert.equal(context.buildDesignIdContext(projected).shepherdPts,'43');
 const insight=context.buildAssessmentCourseInsights(projected,'designpd');assert(insight.rows.some(r=>r.value==='Retained exact report cell'));assert(insight.rows.some(r=>r.label==='Plan'&&r.value==='Moderate_Dreamer'));
 const rootPrecedence={...id,scores:{Primary:'Shepherd',reportPayload:{Primary:'Architect'}}};assert.equal(context.buildDesignIdContext({all:[rootPrecedence],latest:[rootPrecedence]}).primary,'Shepherd','payload fallback must not override direct saved fields');
 const nativePd={...pd,id:'native-pd',source:'designpd_app',source_submitted_at:'2026-04-01',scores:{channel:'native_app',designIdSnapshotId:id.id,reportPayload:{plan_tendency:'Moderate_Dreamer'},pdfMonkey:{status:'success'}}};
 const withNative=await load('lib/trails/course-assessment-report').courseAssessmentReport({all:[...all,nativePd],latest:[]},{id:'offline'});assert.equal(withNative.latest.find(s=>s.assessment_type==='designpd').id,'native-pd');
 const empty=await load('lib/trails/course-assessment-report').courseAssessmentReport({all:[],latest:[]},{id:'offline'});assert.equal(empty.latest.length,0);
 console.log('PASS offline chronology all5 types / unordered / null-invalid source / import time / stable ties / drafts / native PD / payload-only fields / empty / retained history.');
}
async function runtime(){
 const {createClient}=require('@supabase/supabase-js'),secret=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/dydd-online-school-sandbox.json'));
 target=createClient(secret.project_url,secret.service_role_key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{'x-dydd-app':'sandbox2','x-dydd-billing-project':environment.VERCEL_PROJECT_ID},fetch:async(input,init)=>{const method=init?.method||'GET';requests.push({method,path:new URL(typeof input==='string'?input:input.url).pathname});assert.equal(method,'GET','Runtime verification may not write or notify');return fetch(input,init)}}});
 const identity=await target.auth.admin.getUserById(fixture.userId);assert.ifError(identity.error);user=identity.data.user;assert.equal(user.email,fixture.email);assert(user.email_confirmed_at);
 const before=await target.from('assessment_snapshots').select('*').order('id');assert.ifError(before.error);
 const context=load('lib/assessments/student-context');const report=await context.getAssessmentSnapshotsForUser(user.id,user.email);const owned=before.data.filter(s=>s.user_id===user.id);assert.equal(report.all.length,owned.length);assert(report.all.length>=3);
 const current=await load('lib/trails/course-assessment-report').courseAssessmentReport(report,user);assert.equal(current.latest.length,new Set(owned.map(s=>s.assessment_type)).size);
 const canonical=Object.fromEntries(current.latest.map(s=>[s.assessment_type,s.id]));
 const id=context.buildDesignIdContext(current);assert.deepEqual([id.architectPts,id.artisanPts,id.shepherdPts,id.stewardPts],fixture.expectedDesignId);assert.equal(id.integrativeReflection,fixture.integrative);
 const gifts=load('lib/journey/spiritual-gifts-snapshot').journeySpiritualGiftsSnapshotData(current);const ordered=fixture.gifts;assert.deepEqual(plain(gifts.topGifts),ordered);
 const state=await load('lib/spiritual-gifts/course-state').spiritualGiftsCourseState(user);assert.equal(state.assessmentSnapshotId,canonical.spiritual_gifts);assert.deepEqual(plain(state.gifts.map(g=>g.name)),ordered);
 const derived=load('lib/designpd/engine').scoreDesignPd(current.latest.find(s=>s.assessment_type==='designid'));const pd=current.latest.find(s=>s.assessment_type==='designpd');
 const sections=[pd.scores.scores,pd.scores.summary,pd.scores.reportPayload];const saved=k=>sections.find(x=>x?.[k]!==undefined)?.[k];
 for(const axis of ['plan','decide','do']){const label=axis[0].toUpperCase()+axis.slice(1);assert.equal(Number(saved(label+'_Score')),derived.axisScores[axis]);assert.equal(saved(label+'_Tendency'),derived.axisTendencies[axis]);}
 assert.equal(saved('Primary'),'Shepherd');assert.equal(saved('Secondary'),'Steward');assert.equal(saved('Integrative_Reflection'),'Guardian');
 const reportRendering=[];for(const type of ['designid','designpd']){const snapshot=current.latest.find(s=>s.assessment_type===type);const owned=await load('lib/assessments/artifact-access').getOwnedArtifactSnapshot(snapshot.id,user.id,user.email);assert(owned);assert.equal(await load('lib/assessments/artifact-access').getOwnedArtifactSnapshot(snapshot.id,'00000000-0000-0000-0000-000000000001','other@example.invalid'),null);const html=await load('lib/public-assessments/report-preview').renderSavedReportPreview(owned);assert(html&&html.length>10000);assert(html.includes('Guardian'));if(type==='designpd')for(const axis of ['plan','decide','do'])assert(html.includes(derived.axisTendencies[axis].replaceAll('_',' ')));reportRendering.push({type,snapshotId:snapshot.id,htmlCharacters:html.length,identityAndTendenciesPopulated:true,foreignDenied:true});}
 const page=load('app/courses/[courseSlug]/page.tsx').default;
 const classChecks=[];
 for(const [courseSlug,type]of [['designpd-alignment','designpd'],['spiritual-gifts-service','spiritual_gifts'],['fruitlife-360-formation','fruit_360']]){
  let tree;try{tree=await page({params:Promise.resolve({courseSlug}),searchParams:Promise.resolve({})})}catch(e){if(type==='fruit_360'&&!canonical[type]){assert.equal(e.href,'/courses/arrival/fruitlife-360');classChecks.push({courseSlug,properlyBlockedWithoutSavedResult:true});continue}throw e}const props=nodeOf(tree,'AssessmentCourseNavigator');assert.equal(props.connected,true);assert(props.insights.length>0);
  if(type==='designpd'){assert.deepEqual(plain(props.designIdSnapshot.scores.map(s=>s.points)),fixture.expectedDesignId);assert.deepEqual(plain(props.insights.filter(r=>['Plan','Decide','Do'].includes(r.label)).map(r=>r.value)),['Moderate_Dreamer','Moderate_Feel_It','Moderate_Together']);}
  if(type==='spiritual_gifts')assert.deepEqual(plain(props.insights.map(r=>r.value)),ordered);
  classChecks.push({courseSlug,canonical:canonical[type],insightRows:props.insights.length,modules:props.modules.length});
 }
 const idPage=load('app/courses/designid-foundations/page.tsx').default;
 for(const params of [{},{from:'journey'}]){const tree=await idPage({searchParams:Promise.resolve(params)});const props=nodeOf(tree,'DesignIdCourseNavigator');const html=props.modules.flatMap(m=>m.lessons.map(l=>l.bodyHtml)).join('\n');assert(html.includes('Guardian'));for(const [index,name]of ['Architect','Artisan','Shepherd','Steward'].entries()){const score=fixture.expectedDesignId[index];assert(new RegExp(name+'</th><td>'+score+'</td>').test(html));}classChecks.push({courseSlug:'designid-foundations',from:params.from||'direct',canonical:canonical.designid,modules:props.modules.length});}
 const journey=await load('app/journey/page.tsx').default({searchParams:Promise.resolve({})});const j=nodeOf(journey,'JourneyCourseNavigator');assert(j.designIdSnapshotHtml.includes('Guardian'));assert(j.designIdSnapshotHtml.includes('Shepherd: <strong>43</strong>'));const sg=j.spiritualGiftsSnapshotHtml;ordered.forEach(name=>assert(sg.includes(name)));assert.deepEqual(plain(j.reflectionNames),{primary:'Shepherd',secondary:'Steward'});classChecks.push({courseSlug:'journey',canonicalDesignId:canonical.designid,canonicalGifts:canonical.spiritual_gifts});
 // Read-only report opener must select exactly the same IDs as teaching.
 const reportPage=load('app/courses/report/[trail]/page.tsx').default;
 const reportLinks=[];for(const [trail,type]of [['designid','designid'],['designpd','designpd'],['spiritual-gifts','spiritual_gifts'],['fruitlife-360','fruit_360']]){let href;try{await reportPage({params:Promise.resolve({trail}),searchParams:Promise.resolve({})})}catch(e){if(!e.href)throw e;href=e.href}if(canonical[type])assert(href?.includes(canonical[type]),'report link agrees with class '+trail);else assert.equal(href,undefined,'No historical report fallback when none current');reportLinks.push({trail,href:href||null});}
 const canonicalRoute=load('lib/passport/lesson-route').canonicalLessonRoute;for(const [slug,lesson]of [['designid-foundations','welcome-to-designid'],['designpd-alignment','welcome-to-designpd'],['spiritual-gifts-service','welcome-to-spiritual-gifts']]){assert.throws(()=>canonicalRoute(slug,lesson,{}),e=>e.href===`/courses/${slug}?lesson=${lesson}`);}
 const after=await target.from('assessment_snapshots').select('*').order('id');assert.ifError(after.error);assert.deepEqual(after.data,before.data);
 const receipt={status:'PASS',authBoundary:'Trusted existing Auth injected into actual server page modules; not a browser/device session',canonical,designId:{Architect:16,Artisan:19,Shepherd:43,Steward:22,integrative:'Guardian'},spiritualGifts:ordered,designPd:{axisScores:plain(derived.axisScores),axisTendencies:plain(derived.axisTendencies),movement:plain(derived.movement),legitimateExistingReport:true},classChecks,reportLinks,reportRendering,activeHeatherReportCount:owned.length,allActiveHeatherAndUnrelatedRowsUnchanged:true,dbRequests:requests.length,writeRequests:0,emails:0};
 fs.mkdirSync('outputs/heather-canonical-20261221',{recursive:true});fs.writeFileSync('outputs/heather-canonical-20261221/runtime-readback.json',JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt,null,2));
}
(async()=>{await regressions();if(live)await runtime()})().catch(e=>{console.error(e.stack);process.exitCode=1});
