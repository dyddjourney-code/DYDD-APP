const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
const {isSandbox2SceneHost:allowed}=load('lib/basecamp/scene-review.ts',{'next/headers':{headers:async()=>new Headers()}});
const sandbox={NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox',VERCEL:'1',VERCEL_PROJECT_ID:'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'};
assert(allowed('dydd-online-school-sandbox-2.vercel.app',sandbox));
for(const host of ['dydd-online-school-sandbox.vercel.app','app.discoverdivine.design','dydd-online-school.vercel.app','dydd-private-owner-console.vercel.app','localhost:3158','evil.invalid'])assert(!allowed(host,sandbox),host);
assert(!allowed('dydd-online-school-sandbox-2.vercel.app',{...sandbox,NEXT_PUBLIC_DYDD_ENVIRONMENT:'production'}));
assert(!allowed('dydd-online-school-sandbox-2.vercel.app',{...sandbox,VERCEL_PROJECT_ID:'other'}));
assert(allowed('localhost:3158',{NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox'}));
console.log('PASS Sandbox2-only presentation scope; other projects/hosts/production fail closed. Learner auth unchanged.');
