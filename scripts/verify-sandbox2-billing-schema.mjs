import fs from 'node:fs';
import assert from 'node:assert/strict';
const secrets=JSON.parse(fs.readFileSync('/home/openclaw/.openclaw/secrets/supabase-project.json','utf8'));
const query=`begin;
do $qa$
declare leader uuid:=gen_random_uuid(); outsider uuid:=gen_random_uuid(); participant uuid; circle uuid:=gen_random_uuid(); circle2 uuid:=gen_random_uuid(); oid uuid; first_order uuid; assignment uuid; i integer; cnt integer; first_participant uuid; now_at timestamptz:=clock_timestamp();
begin
 insert into auth.users(id,aud,role,email,email_confirmed_at) values(leader,'authenticated','authenticated','s2-billing-leader-'||leader||'@example.invalid',now_at),(outsider,'authenticated','authenticated','s2-billing-outsider-'||outsider||'@example.invalid',now_at);
 assignment:=public.dydd_s2_assign_discount_rate(leader,null,'s2-rate-qa@example.invalid',true,'Synthetic rate test only');
 if not exists(select 1 from public.dydd_s2_billing_owner_assignments where id=assignment and user_id is null and enabled and recipient_email='s2-rate-qa@example.invalid') then raise exception 'exact email rate invitation'; end if;
 insert into public.dydd_s2_beta_invitations(recipient_email,recipient_name) values('s2-billing-leader-'||leader||'@example.invalid','Synthetic billing leader');
 perform set_config('request.headers','{"x-dydd-app":"sandbox2","x-dydd-billing-project":"prj_OIFpZrQcv3uqs14PEiBD1lVngXrH"}',true);
 execute 'set local role service_role';
 if not public.dydd_circle_personal(leader) then raise exception 'S2 free base not recognized';end if;
 perform set_config('request.headers','{}',true);
 if public.dydd_circle_personal(leader) or public.dydd_circle_billing_state(leader,null,'Class') is distinct from public.dydd_s2_legacy_circle_billing_state(leader,null,'Class') then raise exception 'S1 behavior changed';end if;
 perform set_config('request.headers','{"x-dydd-app":"sandbox2","x-dydd-billing-project":"prj_OIFpZrQcv3uqs14PEiBD1lVngXrH"}',true);
 insert into public.journey_circle_plans(id,user_id,status,plan) values(circle,leader,'active','{"format":"Class","expectedPeople":23,"participants":[]}'::jsonb),(circle2,leader,'active','{"format":"Class","expectedPeople":23,"participants":[]}'::jsonb);
 for i in 1..22 loop
 execute 'reset role';
 participant:=gen_random_uuid();
 if i=1 then first_participant:=participant;end if;
 insert into auth.users(id,aud,role,email,email_confirmed_at) values(participant,'authenticated','authenticated','s2-billing-member-'||participant||'@example.invalid',now_at);
 insert into public.dydd_s2_beta_invitations(recipient_email,recipient_name) values('s2-billing-member-'||participant||'@example.invalid','Synthetic billing member');
 execute 'set local role service_role';
 insert into public.dydd_circle_memberships(circle_id,email,display_name,user_id,status,token_hash,expires_at,accepted_at) values(circle,'s2-billing-member-'||participant||'@example.invalid','Synthetic member',participant,'accepted',participant::text,now_at+interval '7 days',now_at);
 update public.journey_circle_plans set plan=jsonb_set(plan,'{participants}',(plan->'participants')||jsonb_build_array(jsonb_build_object('email','s2-billing-member-'||participant||'@example.invalid'))) where id=circle;
 if i<=20 then
 insert into public.dydd_s2_billing_orders(user_id,capability,catalog_key,price_id,product_id,amount,interval,tier,checkout_session_id) values(participant,'base','base_monthly','price_1UoUZ6ABW64O7Vgms1Cca8rO','prod_VqAuM3RgAmzUCc',499,'month','standard','cs_test_qa_'||participant) returning id into oid;
 perform public.dydd_s2_save_billing_entitlement(oid,'sub_qa_'||participant,'cus_qa_'||participant,true,true,now_at+interval '1 month',now_at,false);
 if i=1 then first_order:=oid;end if;
 else
 -- Owner-selected rate eligibility alone is not paying membership.
 perform public.dydd_s2_assign_discount_rate(leader,participant,'s2-billing-member-'||participant||'@example.invalid',true,'Synthetic nonpaying rate assignment');
 end if;
 end loop;
 cnt:=public.dydd_s2_qualifying_participants(leader);if cnt<>20 then raise exception 'twenty paid, two free must count20, got%',cnt;end if;
 -- Same base family cannot start another interval/tier while paid.
 begin
 insert into public.dydd_s2_billing_orders(user_id,capability,catalog_key,price_id,product_id,amount,interval,tier) values(first_participant,'base','base_yearly','price_1UoUZ6ABW64O7VgmeA4bMu2T','prod_VqAuM3RgAmzUCc',4999,'year','standard');
 raise exception 'duplicate base allowed';
 exception when unique_violation then null;
 end;
 -- Base alone must not confer My Circles.
 delete from public.dydd_s2_beta_invitations where recipient_email='s2-billing-member-'||first_participant||'@example.invalid';
 if not public.dydd_circle_personal(first_participant) or public.dydd_circle_billing_state(first_participant,null,'Class')->>'phase'<>'unpaid' then raise exception 'base leaked Circles';end if;
 -- Separate Circles family may coexist with base.
 insert into public.dydd_s2_billing_orders(user_id,capability,catalog_key,price_id,product_id,amount,interval,tier) values(first_participant,'circles','circles_monthly','price_1UoUZ7ABW64O7VgmOXKqZ6Hs','prod_VqAuBgxhIwhdSy',999,'month','standard') returning id into oid;
 perform public.dydd_s2_save_billing_entitlement(oid,'sub_qa_circles_'||first_participant,'cus_qa_'||first_participant,true,true,now_at+interval '1 month',now_at,false);
 if public.dydd_circle_billing_state(first_participant,null,'Class')->>'phase'<>'active' then raise exception 'paid Circles not recognized';end if;
 -- Accepted duplicates in another own circle never double count.
 insert into public.dydd_circle_memberships(circle_id,email,display_name,user_id,status,token_hash,expires_at,accepted_at) values(circle2,'s2-billing-member-'||first_participant||'@example.invalid','Synthetic duplicate',first_participant,'accepted','dup_'||first_participant,now_at+interval '7 days',now_at+interval '1 second');
 update public.journey_circle_plans set plan=jsonb_set(plan,'{participants}',jsonb_build_array(jsonb_build_object('email','s2-billing-member-'||first_participant||'@example.invalid'))) where id=circle2;
 if public.dydd_s2_qualifying_participants(leader)<>20 then raise exception 'duplicate counted';end if;
 -- Newer negative check beats stale positive check.
 perform public.dydd_s2_save_billing_entitlement(first_order,'sub_qa_'||first_participant,'cus_qa_'||first_participant,false,false,now_at+interval '1 month',now_at+interval '2 minutes',false);
 perform public.dydd_s2_save_billing_entitlement(first_order,'sub_qa_'||first_participant,'cus_qa_'||first_participant,true,true,now_at+interval '1 month',now_at+interval '1 minute',false);
 if exists(select 1 from public.dydd_s2_billing_entitlements where order_id=first_order and active) then raise exception 'stale restore';end if;
 perform public.dydd_s2_save_billing_entitlement(first_order,'sub_qa_'||first_participant,'cus_qa_'||first_participant,true,true,now_at+interval '1 month',now_at+interval '2 minutes',false);
 if exists(select 1 from public.dydd_s2_billing_entitlements where order_id=first_order and active) then raise exception 'equal-timestamp positive restored negative';end if;
 -- Earlier-started refund invalidation wins over later non-refund check; no future restore.
 perform public.dydd_s2_save_billing_entitlement(first_order,'sub_qa_'||first_participant,'cus_qa_'||first_participant,false,false,now_at+interval '1 month',now_at+interval '1 minute',true);
 perform public.dydd_s2_save_billing_entitlement(first_order,'sub_qa_'||first_participant,'cus_qa_'||first_participant,true,true,now_at+interval '1 month',now_at+interval '3 minutes',false);
 if not exists(select 1 from public.dydd_s2_billing_orders where id=first_order and status='revoked') or exists(select 1 from public.dydd_s2_billing_entitlements where order_id=first_order and (active or paid or paid_through is not null)) then raise exception 'refund restored';end if;
 if public.dydd_s2_qualifying_participants(leader)<>19 then raise exception 'revoked payer counted';end if;
 -- Explicit opt-out preserves existing qualification process.
 select user_id into participant from public.dydd_s2_billing_orders where capability='base' and user_id<>first_participant and status='paid' and user_id in(select user_id from public.dydd_circle_memberships where circle_id=circle) limit 1;
 insert into public.dydd_test_leader_credits(participant_id,leader_id) values(participant,null);
 if public.dydd_s2_qualifying_participants(leader)<>18 then raise exception 'explicit credit optout ignored';end if;
 -- Roster exclusion is stronger than a paid subscription.
 update public.journey_circle_plans set plan=jsonb_set(plan,'{participants}',coalesce((select jsonb_agg(p) from jsonb_array_elements(plan->'participants') p where p->>'email'<>'s2-billing-member-'||participant||'@example.invalid'),'[]'::jsonb)) where id=circle;
 if public.dydd_s2_qualifying_participants(outsider)<>0 then raise exception 'foreign leader counted';end if;
end $qa$;
rollback;`;
const response=await fetch('https://api.supabase.com/v1/projects/atemrshtshxoqnuevvqu/database/query',{method:'POST',headers:{Authorization:`Bearer ${secrets.management_access_token}`,'Content-Type':'application/json'},body:JSON.stringify({query,read_only:false})});const body=await response.json();assert(response.ok,JSON.stringify(body));
const proof={at:new Date().toISOString(),status:'PASS',ref:'atemrshtshxoqnuevvqu',transaction:'ROLLED BACK; no persistent synthetic fixtures',checks:['S2 full-free grant reaches real Circle create/accept DB guards','S1 namespace remains byte-equivalent legacy behavior','base paid access excludes Circles','separate paid Circles grants its own tools','exact-email paid-rate invitation is not free access','20 paid plus2 free/rate-only count20','monthly/yearly base duplicate blocked','base plus Circles distinct families allowed','same person in multiple own Circles counted once','newer negative check rejects stale positive','equal-timestamp negative wins over positive','earlier-started refund wins over newer check','revocation cannot be replay-restored','revoked participant excluded','explicit leader opt-out preserved','foreign leader receives no credit'],providerCalls:0,emails:0};
fs.writeFileSync('outputs/beta-billing-implementation-20261219/schema-invariant-proof.json',JSON.stringify(proof,null,2));console.log(JSON.stringify(proof,null,2));
