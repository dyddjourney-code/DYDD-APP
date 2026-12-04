const assert=require('node:assert/strict');
const load=require('../scripts/fruitlife-test-load.cjs');
const {NextRequest}=require('next/server');
let calls=0,used=false;
const account=load('lib/commerce/account-access.ts',{'@/lib/supabase/admin':{createSupabaseAdminClient(){throw Error('No real database in fixtures')}},'@/lib/commerce/test-billing-config':{testBillingEnabled:()=>false,assertTestBilling(){}}});
const route=load('app/auth/confirm/route.ts',{'@/lib/commerce/account-access':{...account,signedInAccountDestination:async(_,next)=>next},'@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{verifyOtp:async({token_hash})=>{calls++;if(used||token_hash!=='synthetic-token')return {error:Error('invalid')};used=true;return {error:null}},getUser:async()=>({data:{user:{id:'synthetic-user',email:'synthetic@example.invalid'}}})}})}});
const origin='https://sandbox.example.invalid';
function post(next,token='synthetic-token',headers={}){return new NextRequest(origin+'/auth/confirm',{method:'POST',headers:{origin,...headers},body:new URLSearchParams({token_hash:token,next})})}
(async()=>{
for(const next of ['/base-camp','/profile','https://evil.example/','//evil.example','/\\evil.example']){const response=await route.GET(new NextRequest(origin+'/auth/confirm?'+new URLSearchParams({token_hash:'synthetic-token',next})));assert.equal(response.status,200);assert.equal(response.headers.get('referrer-policy'),'no-referrer');assert.match(response.headers.get('cache-control'),/no-store/);assert.match(response.headers.get('content-security-policy'),/form-action 'self'/);assert.match(await response.text(),/method="post"/)}
assert.equal(calls,0,'GET link previews never consume credentials');
const foreign=await route.POST(post('/base-camp','synthetic-token',{origin:'https://evil.example','sec-fetch-site':'cross-site'}));assert.equal(foreign.status,403);assert.equal(calls,0);
const confirmation=await route.GET(new NextRequest(origin+'/auth/confirm?token_hash=synthetic-token&next=/base-camp'));
const confirmationHtml=await confirmation.text(),nonce=confirmationHtml.match(/name="confirmation_nonce" value="([a-f0-9]+)"/)[1];
const opaque=new NextRequest(origin+'/auth/confirm',{method:'POST',headers:{origin:'null',cookie:'dydd-signin-confirm='+nonce},body:new URLSearchParams({confirmation_nonce:nonce,token_hash:'synthetic-token',next:'/base-camp'})});
assert.equal((await route.POST(opaque)).status,303);used=false;
assert.equal((await route.POST(post('/base-camp','synthetic-token',{origin:'null'}))).status,403);
let response=await route.POST(post('/base-camp'));assert.equal(response.status,303);assert.equal(response.headers.get('location'),origin+'/base-camp');
response=await route.POST(post('/base-camp'));assert.equal(response.status,303);assert.match(response.headers.get('location'),/\/login\?/);
for(const next of ['https://evil.example/','//evil.example','/\\evil.example','/login']){used=false;response=await route.POST(post(next));assert.equal(response.headers.get('location'),origin+'/field-kit')}
console.log('PASS: link-preview GET, cross-site denial, ordinary exchange, 303 navigation, one-time reuse, external/backslash/auth destination rejection.');
})().catch(e=>{console.error(e);process.exit(1)});
