const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let actor=null,calls=[];class OwnerCircleError extends Error{constructor(message,status=400){super(message);this.status=status}}
const route=load('app/api/circles/owner-workspace/route.ts',{
 'next/server':{NextResponse:{json:(body,opts)=>Response.json(body,opts)}},
 '@/lib/circles/server':{sameOrigin:r=>!r.headers.get('origin')||r.headers.get('origin')===new URL(r.url).origin},
 '@/lib/circles/owner-saved-plans':{savedOwnerTeachingPlans:async()=>[{id:'source',name:'Earlier saved plan'}],copyOwnerTeachingPlan:async()=>({circle:{id:'new-copy'}})},
 '@/lib/circles/pdf':{circlePlanHtml:()=>''},
 '@/lib/circles/field-guide-content.json':{steps:['real guide']},
 '@/lib/circles/owner-workspace':{OwnerCircleError,reserveOwnerCircleReport:async()=>({reserved:true}),ownerWorkspaceActor:async()=>actor,loadOwnerCircleHome:async id=>({owner:true,circles:[],userId:id}),loadOwnerCircleDetail:async(id,cid)=>{if(cid==='foreign')throw new OwnerCircleError('Not available',404);return{circle:{id:cid,status:'active',plan:{name:'Safe'}}}},saveOwnerCirclePlan:async(id,b)=>{calls.push({id,b});return{circle:b}},operateOwnerCircle:async(id,b)=>{calls.push({id,b});return{saved:true}}}
});
const url='https://dydd-online-school-sandbox-2.vercel.app/api/circles/owner-workspace';
async function post(body,headers={}){return route.POST(new Request(url,{method:'POST',headers:{origin:new URL(url).origin,...headers},body}))}
(async()=>{
 for(const q of ['', '?review=owner&key=forged','?review=new&key=forged'])assert.equal((await route.GET(new Request(url+q))).status,403);
 assert.equal((await post('{}')).status,403);assert.equal(calls.length,0);
 actor={userId:'established-owner'};
 const r=await route.GET(new Request(url));assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'private, no-store');assert.equal(r.headers.get('vary'),'Cookie');
 assert.equal((await route.GET(new Request(url+'?circleId=foreign'))).status,404);
 assert.equal((await post('{}',{origin:'https://evil.invalid'})).status,403);assert.equal((await post('{}',{'sec-fetch-site':'cross-site'})).status,403);
 assert.equal((await post('{')).status,400);assert.equal((await post('x'.repeat(250001))).status,413);
 assert.equal((await post('{"action":"invite","userId":"foreign"}')).status,200);assert.equal(calls[0].id,'established-owner');
 const guide=await route.GET(new Request(url+'?guide=1&circle=owned'));assert.equal(guide.status,200);assert((await guide.json()).content);
 console.log('PASS private owner API: anonymous/forged403, exact server actor, foreign404, CSRF403, malformed400, oversized413, private-no-store, guide authorization. No actual storage/DB/email writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
