const test=require('node:test'),assert=require('node:assert/strict');
process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET='whsec_synthetic_only_no_provider';
// Fresh loader per fixture prevents mock/cache leakage between security cases.
function loader(){delete require.cache[require.resolve('../scripts/fruitlife-test-load.cjs')];return require('../scripts/fruitlife-test-load.cjs');}
function fixture(options={}){
 const calls={provider:0,rpc:[],tables:[],sessions:0,subscriptions:0};
 const events=new Set();let saved;
 const db={from(table){calls.tables.push(table);let op='select',value;const q={};for(const method of ['select','eq','not','in','order','limit','neq'])q[method]=()=>q;
 for(const method of ['insert','update','upsert'])q[method]=v=>{op=method;value=v;return q;};
 const result=()=>{if(table.endsWith('_events')){if(op==='upsert'){events.add(value.id);return {data:null,error:null};}return {data:events.has(options.eventId||'evt_old')?{id:options.eventId||'evt_old'}:null,error:null};}
 if(table==='dydd_s2_billing_orders'){if(op==='insert')return {data:{...order,...value},error:null};if(op==='update')return {data:null,error:null};return {data:options.checkout?null:order,error:null};}
 return {data:[],error:null};};q.single=q.maybeSingle=async()=>result();q.then=(resolve,reject)=>Promise.resolve(table==='dydd_s2_billing_orders'&&options.checkout&&op==='select'?{data:[],error:null}:result()).then(resolve,reject);return q;},async rpc(name,args){calls.rpc.push({name,args});saved=args;return {data:null,error:null};}};
 const access={ownerDiscountAssignment:async()=>options.assignment||null,sandbox2BaseAccess:async()=>true,sandbox2FullFree:async()=>Boolean(options.fullFree),sandbox2QualifyingParticipants:async()=>0};
 const mocks={'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},'./access':{betaRuntime:()=>true,sandbox2BetaOrigin:'https://sandbox2.example'},'@/lib/commerce/test-billing-config':{assertTestBilling(){},getTestStripe(){calls.provider++;return stripe;}},'./billing-access':access};
 const load=loader(),config=load('lib/beta/billing-config.ts',mocks),spec=config.billingCatalog.base_monthly;
 const price={id:spec.price,product:spec.product,livemode:false,active:true,currency:'usd',unit_amount:499,type:'recurring',recurring:{interval:'month',interval_count:1},billing_scheme:'per_unit'};
 const order={id:'order_1',user_id:'verified-user',capability:'base',catalog_key:spec.key,price_id:spec.price,product_id:spec.product,amount:499,currency:'usd',interval:'month',tier:'standard',owner_assignment_id:null,checkout_session_id:'cs_1',subscription_id:'sub_1',customer_id:'cus_1',status:'paid'};
 const metadata={app:'dydd_sandbox2_test_v1',order_id:order.id,user_id:order.user_id,capability:'base',interval:'month',rate_tier:'standard'};
 const now=Math.floor(Date.now()/1000),start=now-100,end=now+3600;
 const invoice={id:'in_1',livemode:false,customer:'cus_1',parent:{subscription_details:{subscription:'sub_1'}},currency:'usd',discounts:[],total:499,amount_due:499,amount_paid:499,status:'paid'};
 const sub={id:'sub_1',livemode:false,metadata,customer:'cus_1',status:'active',discounts:[],latest_invoice:invoice,items:{has_more:false,data:[{quantity:1,price,current_period_start:start,current_period_end:end}]}};
 const session={id:'cs_1',customer:'cus_1',livemode:false,mode:'subscription',client_reference_id:order.user_id,metadata:{...metadata},line_items:{has_more:false,data:[{quantity:1,price}]},currency:'usd',amount_total:499,total_details:{amount_discount:0,amount_tax:0},subscription:'sub_1',status:'complete',payment_status:'paid'};
 const charge={id:'ch_1',livemode:false,paid:true,currency:'usd',amount_refunded:0,disputed:false};
 const stripe={subscriptions:{retrieve:async()=>{calls.subscriptions++;return sub;}},checkout:{sessions:{retrieve:async()=>{calls.sessions++;return session;},create:async args=>{calls.created=args;return {...session,id:'cs_new',client_reference_id:args.client_reference_id,url:'https://checkout.stripe.com/c/pay_test'};}}},prices:{retrieve:async id=>({...price,...(Object.values(config.billingCatalog).find(s=>s.price===id)?{id,unit_amount:Object.values(config.billingCatalog).find(s=>s.price===id).amount}: {})})},products:{retrieve:async()=>({livemode:false,active:true})},invoices:{listLineItems:async()=>({has_more:false,data:[{quantity:1,pricing:{price_details:{price:order.price_id}},period:{start,end},amount:499} ]})},invoicePayments:{list:async()=>({has_more:false,data:[{livemode:false,payment:{charge:'ch_1'},amount_paid:499}]})},charges:{retrieve:async()=>charge}};
 const server=load('lib/beta/billing-server.ts',mocks),webhook=load('lib/beta/billing-webhook.ts',mocks);
 return {config,server,webhook,calls,price,order,session,sub,charge,stripe,events,get saved(){return saved;}};
}
test('strict checkout rejects caller-controlled price, discount, identity and extra fields',()=>{
 const {config}=fixture();for(const extra of [{price:'price_bad'},{discount:50},{coupon:'x'},{ownerEligible:true},{user_id:'victim'},{tier:'owner_selected'},{quantity:2}])assert.throws(()=>config.strictCheckoutInput({capability:'base',interval:'month',...extra}));
 for(const value of [null,[],{}, {capability:'circles',interval:'year'},{capability:'base',interval:'weekly'}])assert.throws(()=>config.strictCheckoutInput(value));
 assert.deepEqual(config.strictCheckoutInput({capability:'base',interval:'year'}),{capability:'base',interval:'year'});
});
test('catalog independently rejects wrong amount/product/live mode/interval/count and flexible pricing',()=>{
 const {config,price}=fixture(),spec=config.billingCatalog.base_monthly;config.validateBillingPrice(price,spec);
 for(const patch of [{unit_amount:299},{product:'prod_other'},{livemode:true},{recurring:{interval:'year',interval_count:1}},{recurring:{interval:'month',interval_count:2}},{currency:'eur'},{active:false},{type:'one_time'},{billing_scheme:'tiered'},{custom_unit_amount:{}},{transform_quantity:{}},{tiers_mode:'volume'}])assert.throws(()=>config.validateBillingPrice({...price,...patch},spec),JSON.stringify(patch));
});
test('full-free checkout exits before provider or database initialization',async()=>{
 const f=fixture({fullFree:true});await assert.rejects(f.server.startSandbox2Checkout({id:'owner'},'base','month'),/No checkout/);assert.equal(f.calls.provider,0);assert.deepEqual(f.calls.tables,[]);
});
test('owner-selected price is selected only by trusted assignment and never a caller discount',async()=>{
 for(const assignment of [null,{id:'assignment_1'}]){const f=fixture({checkout:true,assignment});await f.server.startSandbox2Checkout({id:'verified-user',email:'verified@example.com'},'base','month');assert.equal(f.calls.created.line_items[0].price,assignment?f.config.billingCatalog.base_owner_monthly.price:f.config.billingCatalog.base_monthly.price);assert.equal(f.calls.created.client_reference_id,'verified-user');assert.equal(f.calls.created.metadata.user_id,'verified-user');assert.equal('discounts' in f.calls.created,false);assert.equal('allow_promotion_codes' in f.calls.created,false);}
});
test('subscription identity refuses a different account, order, customer or discounted subscription',()=>{
 const f=fixture();f.server.validateSubscriptionIdentity(f.sub,f.order);
 for(const patch of [{metadata:{...f.sub.metadata,user_id:'victim'}},{metadata:{...f.sub.metadata,order_id:'other'}},{customer:'cus_other'},{discounts:[{}]},{trial_end:123},{items:{...f.sub.items,data:[...f.sub.items.data,...f.sub.items.data]}}])assert.throws(()=>f.server.validateSubscriptionIdentity({...f.sub,...patch},f.order));
});
test('checkout fulfillment rejects tampered session identity before entitlement write',async()=>{
 for(const mutate of [s=>s.client_reference_id='victim',s=>s.metadata.user_id='victim',s=>s.metadata.order_id='different',s=>s.mode='payment',s=>s.amount_total=299,s=>s.total_details.amount_discount=200,s=>s.line_items.data[0].quantity=2]){const f=fixture();mutate(f.session);await assert.rejects(f.webhook.fulfillSandbox2Checkout(f.stripe,'cs_1'));assert.equal(f.calls.rpc.length,0);}
});
test('webhook rereads current provider state rather than trusting old active event; replay is inert',async()=>{
 const f=fixture();f.sub.status='canceled';const event={id:'evt_old',type:'customer.subscription.updated',livemode:false,data:{object:{id:'sub_1',status:'active',metadata:f.sub.metadata}}};await f.webhook.handleSandbox2BillingEvent(f.stripe,event);assert.equal(f.saved.p_active,false);assert.ok(f.calls.subscriptions>0);const reads=f.calls.subscriptions,writes=f.calls.rpc.length;await f.webhook.handleSandbox2BillingEvent(f.stripe,event);assert.equal(f.calls.subscriptions,reads);assert.equal(f.calls.rpc.length,writes);
});
test('old paid event cannot restore access when current charge is refunded',async()=>{
 const f=fixture();f.charge.amount_refunded=499;await f.webhook.handleSandbox2BillingEvent(f.stripe,{id:'evt_old',livemode:false,type:'customer.subscription.updated',data:{object:{id:'sub_1',metadata:f.sub.metadata,status:'active'}}});assert.equal(f.saved.p_active,false);assert.equal(f.saved.p_paid,false);assert.equal(f.saved.p_invalidated,true);
});
test('LIVE event never touches ledger, provider or entitlement',async()=>{
 const f=fixture();await assert.rejects(f.webhook.handleSandbox2BillingEvent(f.stripe,{id:'evt_live',livemode:true}),/LIVE/);assert.deepEqual(f.calls.tables,[]);assert.equal(f.calls.subscriptions,0);assert.equal(f.calls.rpc.length,0);
});
test('strict checkout requires primitive strings, not string-coercible arrays or objects',()=>{
 const {config}=fixture();for(const body of [{capability:['base'],interval:'month'},{capability:'base',interval:['year']},{capability:{toString:()=> 'base'},interval:'month'}])assert.throws(()=>config.strictCheckoutInput(body));
});
test('HTTP identity uses verified auth session and refuses anonymous/unverified/cross-site mutations',async()=>{
 let user={id:'session-user',email_confirmed_at:'2026-12-01',is_anonymous:false};let authCalls=0;
 const load=loader(),http=load('lib/beta/billing-http.ts',{'next/server':{NextResponse:{json:(value,opts)=>({value,...opts})}},'./billing-config':{assertSandbox2Billing(){},assertSandbox2BillingIdentity(){}},'@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>{authCalls++;return {data:{user},error:null};}}})}});
 const request=(headers={origin:'https://sandbox2.example'})=>new Request('https://sandbox2.example/api/billing',{method:'POST',headers,body:JSON.stringify({user_id:'victim'})});
 assert.equal((await http.billingUser(request(),true)).id,'session-user');const before=authCalls;
 await assert.rejects(http.billingUser(request({origin:'https://evil.example'}),true),/signed-in/);await assert.rejects(http.billingUser(request({origin:'https://sandbox2.example','sec-fetch-site':'cross-site'}),true));assert.equal(authCalls,before);
 for(const patch of [{email_confirmed_at:null},{is_anonymous:true}]){user={id:'session-user',email_confirmed_at:'2026-12-01',is_anonymous:false,...patch};await assert.rejects(http.billingUser(request(),true),/verified/);}
 assert.equal(http.billingReply({ok:true}).headers['Cache-Control'],'private, no-store');
 await assert.rejects(http.billingBody(new Request('https://sandbox2.example',{method:'POST',body:'x'.repeat(2049)})),/too large/);
});
function rateFixture({runtime=true,actorAllowed=true,rows=[],user={id:'user_1',email:'Confirmed@Example.invalid',email_confirmed_at:'2026-12-01',is_anonymous:false}}={}){
 const calls={rpc:[],writes:[],tables:[]};
 const db={auth:{admin:{getUserById:async()=>({data:{user},error:null})}},rpc:async(name,args)=>{calls.rpc.push({name,args});return {data:'assignment_new',error:null};},from(table){calls.tables.push(table);const filters=[];let update;const q={eq:(k,v)=>{filters.push([k,v]);return q;},is:(k,v)=>{filters.push([k,v]);return q;},select:()=>q,order:()=>q,limit:()=>q,update:v=>{update=v;calls.writes.push(v);return q;},maybeSingle:async()=>{const row=rows.filter(r=>filters.every(([k,v])=>r[k]===v)).sort((a,b)=>b.created_at.localeCompare(a.created_at)||b.id.localeCompare(a.id))[0]||null;return {data:row?{...row,...update}:null,error:null};}};return q;}};
 const access=loader()('lib/beta/billing-access.ts',{'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},'@/lib/commerce/sandbox2-owner-access':{hasSandbox2OwnerAccess:async()=>actorAllowed},'@/lib/commerce/personal-access':{hasLifetimePersonalAccess:async()=>false},'./access':{betaRuntime:()=>runtime,hasSandbox2BetaAccess:async()=>false},'./billing-config':{assertSandbox2Billing(){},assertSandbox2BillingIdentity(){}}});return {access,calls};
}
test('owner paid-rate assignment requires verified owner, audit reason and trusted target identity',async()=>{
 const denied=rateFixture({actorAllowed:false});await assert.rejects(denied.access.assignSandbox2OwnerDiscount({actorId:'caller',email:'x@example.invalid',enabled:true,reason:'Valid audit reason'}),/owner/);assert.equal(denied.calls.rpc.length,0);
 const valid=rateFixture();await valid.access.assignSandbox2OwnerDiscount({actorId:'owner',userId:'user_1',email:'attacker@example.invalid',enabled:true,reason:'Owner-approved base rate'});assert.equal(valid.calls.rpc[0].args.p_email,'confirmed@example.invalid');assert.equal(valid.calls.rpc[0].args.p_user,'user_1');
 await assert.rejects(valid.access.assignSandbox2OwnerDiscount({actorId:'owner',email:'x@example.invalid',enabled:true,reason:'short'}),/audit reason/);
 const anonymous=rateFixture({user:{id:'user_1',email:'x@example.invalid',email_confirmed_at:'date',is_anonymous:true}});await assert.rejects(anonymous.access.assignSandbox2OwnerDiscount({actorId:'owner',userId:'user_1',enabled:true,reason:'Valid audit reason'}),/verified/);
});
test('exact-email paid-rate invitations support registration without free grants and latest revocation wins',async()=>{
 const rows=[{id:'old',user_id:null,recipient_email:'confirmed@example.invalid',enabled:true,created_at:'2026-12-01'},{id:'new',user_id:null,recipient_email:'confirmed@example.invalid',enabled:false,created_at:'2026-12-02'}];
 const active=rateFixture({rows:rows.slice(0,1)});assert.equal(await active.access.billingRecipientAllowed('Confirmed@Example.invalid'),true);assert.equal(await active.access.billingRecipientAllowed('outsider@example.invalid'),false);assert.deepEqual([...new Set(active.calls.tables)],['dydd_s2_billing_owner_assignments']);
 assert.equal(await rateFixture({rows}).access.billingRecipientAllowed('confirmed@example.invalid'),false);assert.equal(await rateFixture({runtime:false,rows}).access.billingRecipientAllowed('confirmed@example.invalid'),false);
 const invitation=rateFixture();await invitation.access.assignSandbox2OwnerDiscount({actorId:'owner',email:' New@Example.invalid ',enabled:true,reason:'Synthetic owner-selected paid rate'});assert.equal(invitation.calls.rpc[0].args.p_email,'new@example.invalid');assert.equal(invitation.calls.rpc[0].args.p_user,null);
});
test('owner-rate invitation binds once to verified exact email and never transfers between identities',async()=>{
 const row={id:'invite_1',user_id:null,recipient_email:'confirmed@example.invalid',enabled:true,created_at:'2026-12-01'};
 const f=rateFixture({rows:[row]});assert.equal((await f.access.ownerDiscountAssignment('user_1')).id,'invite_1');assert.deepEqual(f.calls.writes,[{user_id:'user_1'}]);
 const other=rateFixture({rows:[{...row,user_id:'other_user'}]});assert.equal(await other.access.ownerDiscountAssignment('user_1'),null);assert.equal(other.calls.writes.length,0);
});
test('raw signed webhook boundary rejects tampering/LIVE and dispatches S2 without touching legacy ledger',async()=>{
 const Stripe=require('stripe'),stripe=new Stripe('sk_test_synthetic_local_only'),secret='whsec_synthetic_signature_test';process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET=secret;
 let s2=0,legacy=0;const route=loader()('app/api/stripe/test-webhook/route.ts',{'next/server':{NextResponse:{json:(body,opts={})=>({body,status:opts.status||200})}},'@/lib/commerce/test-billing-config':{assertTestBilling(){},getTestStripe:()=>stripe},'@/lib/beta/access':{betaRuntime:()=>true},'@/lib/beta/billing-webhook':{handleSandbox2BillingEvent:async()=>{s2++;return true;}},'@/lib/commerce/test-billing':{handleTestEvent:async()=>{legacy++;}}});
 const event={id:'evt_synthetic',type:'checkout.session.completed',livemode:false,data:{object:{id:'cs_test_synthetic',metadata:{app:'dydd_sandbox2_test_v1'}}}},payload=JSON.stringify(event),signature=stripe.webhooks.generateTestHeaderString({payload,secret});
 const request=(body,header)=>new Request('https://dydd-online-school-sandbox-2.vercel.app/api/stripe/test-webhook',{method:'POST',body,headers:header?{'stripe-signature':header}:{}});
 assert.equal((await route.POST(request(payload))).status,400);assert.equal((await route.POST(request(payload+' ',signature))).status,400);assert.equal(s2,0);
 const live=JSON.stringify({...event,livemode:true});assert.equal((await route.POST(request(live,stripe.webhooks.generateTestHeaderString({payload:live,secret})))).status,400);assert.equal(s2,0);
 assert.equal((await route.POST(request(payload,signature))).status,200);assert.equal(s2,1);assert.equal(legacy,0);
 delete process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET;assert.equal((await route.POST(request(payload,signature))).status,503);assert.equal(s2,1);
 process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET='whsec_synthetic_only_no_provider';
});
test('missing signed webhook configuration cannot create a new checkout',async()=>{
 const f=fixture({checkout:true});delete process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET;
 await assert.rejects(f.server.startSandbox2Checkout({id:'verified-user',email:'x@example.invalid'},'base','month'),/signed webhook/);assert.equal(f.calls.provider,0);assert(f.calls.tables.every(t=>t==='dydd_personal_access'));
 process.env.STRIPE_DYDD_TEST_WEBHOOK_SECRET='whsec_synthetic_only_no_provider';
});
function membershipFixture({s2=true,enabled=false,lifetime=false,paidRows=[],legacyRows=[],standalone=false}={}){
 const user={id:'fresh_verified',email:'fresh@example.invalid'},calls={activation:0};
 const db={from(table){let one=false;const q={select:()=>q,eq:()=>q,in:()=>q,limit:()=>q,maybeSingle:()=>{one=true;return q;},then(resolve,reject){let data=table==='dydd_test_billing_entitlements'?legacyRows:table==='dydd_test_billing_orders'?legacyRows.map(r=>({id:r.order_id,status:'paid'})):table==='fruitlife_360_sessions'?[{created_by_user_id:user.id}]:table==='fruitlife_360_entitlements'&&standalone?[{id:'saved_standalone'}]:[];return Promise.resolve({data:one?data[0]||null:data,error:null}).then(resolve,reject);}};return q;},auth:{admin:{getUserById:async()=>({data:{user},error:null})}}};
 const mocks={'@/lib/beta/access':{betaRuntime:()=>s2,hasSandbox2BetaAccess:async()=>{calls.activation++;return lifetime;}},'@/lib/beta/billing-access':{sandbox2PaidEvidence:async()=>paidRows},'@/lib/beta/billing-config':{assertSandbox2BillingIdentity(){}},'@/lib/supabase/admin':{createSupabaseAdminClient:()=>db},'./personal-access':{hasLifetimePersonalAccess:async()=>lifetime},'./test-billing-config':{testBillingEnabled:()=>enabled,assertTestBilling(){}},'@/lib/admin-access':{isDyddAdminEmail:()=>false},'next/navigation':{redirect:path=>{throw Error('redirect:'+path);}}};
 const access=loader()('lib/commerce/account-access.ts',mocks);return {access,user,calls};
}
test('fresh verified owner-rate signup without paid evidence cannot unlock S2 premium content, even before billing activation',async()=>{
 const f=membershipFixture();assert.equal((await f.access.getPersonalMembershipState(f.user.id)).phase,'untracked');assert.equal(await f.access.personalMembershipExpired(f.user),true);
 await assert.rejects(f.access.requirePersonalMembershipContent(f.user,'/journey'),/redirect:\/renew/);
 for(const next of ['/journey','/waypoints','/courses/designid-foundations'])assert.match(await f.access.signedInAccountDestination(f.user,next),/^\/renew\?/);
 for(const next of ['/hq#purchases','/profile','/spiritual-gifts','/courses/spiritual-gifts-service','/designid/report?snapshot=owned','/fruitlife360/report?snapshot=owned','/field-kit','/reset-password'])assert.equal(await f.access.signedInAccountDestination(f.user,next),next);
 assert(f.calls.activation>0,'login checks free-beta activation independently of billing mode');assert.equal(await f.access.personalMembershipExpired(f.user,false),false,'existing untracked artifact history keeps prior rules');
 await assert.rejects(f.access.requireFruitLifeSelfMembership('own_unpaid_session'),/redirect:\/renew/);
 const saved=membershipFixture({standalone:true});await saved.access.requireFruitLifeSelfMembership('own_paid_standalone_session');
});
test('full-free grants, current S2/legacy paid base and non-S2 semantics survive fresh-account restriction',async()=>{
 const end=new Date(Date.now()+3600000).toISOString(),row={order_id:'paid_base',active:true,paid:true,expires_at:end,paid_through:end};
 for(const options of [{lifetime:true},{paidRows:[row]},{legacyRows:[row]}]){const f=membershipFixture(options);assert.equal(await f.access.personalMembershipExpired(f.user),false);await f.access.requirePersonalMembershipContent(f.user,'/journey');}
 const refunded=membershipFixture({paidRows:[{...row,active:false,paid:false,invalidated:true,paid_through:null}]});assert.equal(await refunded.access.personalMembershipExpired(refunded.user),true);
 for(const enabled of [false,true]){const f=membershipFixture({s2:false,enabled});assert.equal(await f.access.personalMembershipExpired(f.user),false);await f.access.requirePersonalMembershipContent(f.user,'/journey');}
});
test('database namespace marker is emitted only by an actual isolated Sandbox2 server project',()=>{
 const original={};for(const key of ['SUPABASE_SERVICE_ROLE_KEY','NEXT_PUBLIC_DYDD_ENVIRONMENT','NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF','VERCEL_PROJECT_ID','VERCEL_PROJECT_PRODUCTION_URL'])original[key]=process.env[key];
 let url='https://atemrshtshxoqnuevvqu.supabase.co',captured;const admin=loader()('lib/supabase/admin.ts',{'./email-namespace':{isolateSandbox2Email:x=>x},'@supabase/supabase-js':{createClient:(u,key,opts)=>{captured=opts.global.headers;return {};}},'./config':{getSupabaseConfig:()=>({url})}});
 try{
 Object.assign(process.env,{SUPABASE_SERVICE_ROLE_KEY:'synthetic_local_only',NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox',NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF:'atemrshtshxoqnuevvqu',VERCEL_PROJECT_ID:'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'});
 admin.createSupabaseAdminClient();assert.equal(captured['x-dydd-billing-project'],'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH');
 process.env.VERCEL_PROJECT_ID='prj_shared_sandbox1';admin.createSupabaseAdminClient();assert.equal(captured['x-dydd-billing-project'],undefined);
 process.env.VERCEL_PROJECT_ID='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH';process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='production';admin.createSupabaseAdminClient();assert.equal(captured['x-dydd-billing-project'],undefined);
 process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='sandbox';url='https://different.supabase.co';admin.createSupabaseAdminClient();assert.equal(captured['x-dydd-billing-project'],undefined);
 }finally{for(const [key,value] of Object.entries(original))if(value===undefined)delete process.env[key];else process.env[key]=value;}
});
test('shared Supabase ref cannot select Sandbox2 billing UI without explicit S2 build namespace',()=>{
 const original={environment:process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT,ref:process.env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF,namespace:process.env.NEXT_PUBLIC_DYDD_BILLING_NAMESPACE};
 const ui=loader()('components/contextual-purchases.tsx',{'@/components/assessment-timing-status':{},'@/lib/environment':{isSandbox:()=>process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT==='sandbox'},'@/lib/designpd/generation':{},'next/navigation':{},'next/link':{},'@/components/review-aware-link':{},'@/components/test-subscription-controls':{},'@/app/memberships/checkout-button':{}});
 try{Object.assign(process.env,{NEXT_PUBLIC_DYDD_ENVIRONMENT:'sandbox',NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF:'atemrshtshxoqnuevvqu'});delete process.env.NEXT_PUBLIC_DYDD_BILLING_NAMESPACE;assert.equal(ui.isSandbox2Billing(),false);process.env.NEXT_PUBLIC_DYDD_BILLING_NAMESPACE='sandbox2';assert.equal(ui.isSandbox2Billing(),true);process.env.NEXT_PUBLIC_DYDD_ENVIRONMENT='production';assert.equal(ui.isSandbox2Billing(),false);
 }finally{for(const [key,value] of Object.entries({NEXT_PUBLIC_DYDD_ENVIRONMENT:original.environment,NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF:original.ref,NEXT_PUBLIC_DYDD_BILLING_NAMESPACE:original.namespace}))if(value===undefined)delete process.env[key];else process.env[key]=value;}
});
test('direct premium course URL cannot bypass fresh unpaid gate when billing mode is off',async()=>{
 const f=membershipFixture(),course=loader()('lib/trails/course-access.ts',{'./anonymous-review':{anonymousCourseReview:async()=>false},'@/lib/basecamp/scene-review':{sandbox2SceneReviewEnabled:async()=>false},'@/lib/commerce/sandbox2-owner-access':{sandbox2OwnerRuntime:()=>true,hasSandbox2OwnerAccess:async()=>false},'@/lib/commerce/test-billing-config':{testBillingEnabled:()=>false},'@/lib/commerce/account-access':f.access,'@/lib/courses/course-catalog':{getLearningLesson:()=>null},'./course-origin':{courseCardHref:()=>'/courses/designid-foundations',courseOrigin:()=>''},'./course-preview':{isOwnerCoursePreview:()=>false},'next/navigation':{redirect:path=>{throw Error('redirect:'+path);}},'@/lib/supabase/server':{createSupabaseServerClient:async()=>({auth:{getUser:async()=>({data:{user:f.user}})}})},'./course-eligibility':{},'@/lib/designpd/access':{},'./catalog':{trailDefinitions:[{id:'designid',courseSlug:'designid-foundations',assessmentType:'designid'}]},'@/lib/review/heather':{}});
 await assert.rejects(course.requireTrailCourseAssessment({slug:'designid-foundations',snapshots:[],email:f.user.email,signedIn:true,preview:false}),/redirect:\/renew/);
});
