-- Circle triggers invoke commercial helpers inside Postgres. Preserve exact legacy
-- helper bodies, dispatch ONLY service-role requests explicitly namespaced by the
-- existing Sandbox2 server admin client; public/client headers cannot opt in.
do $copy$
declare definition text;
begin
 definition:=pg_get_functiondef('public.dydd_circle_personal(uuid)'::regprocedure);
 if position('dydd_s2_' in definition)>0 then raise exception 'Unexpected personal helper drift';end if;
 execute replace(definition,'FUNCTION public.dydd_circle_personal(','FUNCTION public.dydd_s2_legacy_circle_personal(');
 definition:=pg_get_functiondef('public.dydd_circle_billing_state(uuid,uuid,text)'::regprocedure);
 if position('dydd_s2_' in definition)>0 then raise exception 'Unexpected Circle helper drift';end if;
 execute replace(definition,'FUNCTION public.dydd_circle_billing_state(','FUNCTION public.dydd_s2_legacy_circle_billing_state(');
end $copy$;
create function public.dydd_s2_billing_request_scope() returns boolean language sql stable security invoker set search_path='' as $$
 select current_user='service_role' and coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-dydd-app','')='sandbox2';
$$;
create function public.dydd_s2_billing_full_free(who uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=who and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and (
 (u.id='bf8d59a6-69f6-4b30-82ad-fa722c3879a4'::uuid and lower(u.email)='willoughby.john@gmail.com') or exists(
 select 1 from public.dydd_s2_beta_invitations i where i.environment='sandbox2' and i.recipient_email=lower(btrim(u.email)) and i.revoked_at is null and (i.redeemed_by is null or i.redeemed_by=u.id))));
$$;
create function public.dydd_s2_circle_personal(who uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select public.dydd_s2_billing_full_free(who) or public.dydd_s2_legacy_circle_personal(who) or exists(
 select 1 from public.dydd_s2_billing_entitlements e join public.dydd_s2_billing_orders o on o.id=e.order_id
 where e.user_id=who and e.capability='base' and e.active and e.paid and e.expires_at>now() and e.paid_through>now() and not e.invalidated and o.status='paid');
$$;
create function public.dydd_s2_circle_billing_state(p_owner uuid,p_circle uuid,p_format text) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare personal boolean;couple boolean:=p_format='Couple';full_free boolean;current_paid boolean:=false;unlocked boolean:=false;until_at timestamptz;ends_at timestamptz;phase text;
begin
 if p_circle is not null and not exists(select 1 from public.journey_circle_plans where id=p_circle and user_id=p_owner and plan->>'format'=p_format) then raise exception 'Circle owner and format required';end if;
 personal:=public.dydd_s2_circle_personal(p_owner);full_free:=public.dydd_s2_billing_full_free(p_owner);
 if couple then
 personal:=personal and not exists(select 1 from public.dydd_circle_memberships m where m.circle_id=p_circle and m.status='accepted' and m.user_id is not null and m.user_id<>p_owner and not public.dydd_s2_circle_personal(m.user_id));
 end if;
 current_paid:=full_free or (personal and (public.dydd_s2_qualifying_participants(p_owner)>=20 or exists(
 select 1 from public.dydd_s2_billing_entitlements e join public.dydd_s2_billing_orders o on o.id=e.order_id where e.user_id=p_owner and e.capability='circles' and e.active and e.paid and e.expires_at>now() and e.paid_through>now() and not e.invalidated and o.status='paid')));
 if current_paid and personal then phase:='active';
 elsif couple then
 select exists(select 1 from public.dydd_test_billing_entitlements e join public.dydd_test_billing_orders o on o.id=e.order_id join public.dydd_test_couple_bindings b on b.circle_id=p_circle and b.user_id=e.user_id where e.user_id=p_owner and e.scope_id=p_circle::text and e.capability='couples_circle' and e.active and e.paid and o.status<>'revoked') into unlocked;
 phase:=case when unlocked and personal then 'active' when unlocked then 'read_only' else 'unpaid' end;
 else
 select max(boundary),coalesce(bool_or(boundary>now()),false) into until_at,current_paid from (
 select e.paid_through boundary from public.dydd_s2_billing_entitlements e join public.dydd_s2_billing_orders o on o.id=e.order_id where e.user_id=p_owner and e.capability='circles' and not e.invalidated and o.status<>'revoked'
 union all select e.paid_through boundary from public.dydd_test_billing_entitlements e join public.dydd_test_billing_orders o on o.id=e.order_id where e.user_id=p_owner and e.capability='circle_leadership' and o.status<>'revoked') history;
 -- Paid history alone never restores a failed current invoice's S2 entitlement.
 current_paid:=exists(select 1 from public.dydd_test_billing_entitlements e join public.dydd_test_billing_orders o on o.id=e.order_id where e.user_id=p_owner and e.capability='circle_leadership' and e.active and e.paid and e.expires_at>now() and o.status<>'revoked');
 ends_at:=until_at+interval '30 days';
 phase:=case when current_paid and personal then 'active' when until_at<=now() and ends_at>now() and personal then 'transition' when until_at is not null then 'read_only' else 'unpaid' end;
 end if;
 return jsonb_build_object('phase',phase,'canCreate',phase='active' and not couple,'canEnroll',phase='active','canOperate',phase in ('active','transition'),'canRead',true,'paidThrough',until_at,'transitionEndsAt',ends_at,'personalActive',personal,'couples',couple);
end $$;
create or replace function public.dydd_circle_personal(who uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select case when public.dydd_s2_billing_request_scope() then public.dydd_s2_circle_personal(who) else public.dydd_s2_legacy_circle_personal(who) end;
$$;
create or replace function public.dydd_circle_billing_state(p_owner uuid,p_circle uuid,p_format text) returns jsonb language sql stable security invoker set search_path='' as $$
 select case when public.dydd_s2_billing_request_scope() then public.dydd_s2_circle_billing_state(p_owner,p_circle,p_format) else public.dydd_s2_legacy_circle_billing_state(p_owner,p_circle,p_format) end;
$$;
do $grants$ declare f record;begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and (p.proname in('dydd_circle_personal','dydd_circle_billing_state') or p.proname in('dydd_s2_legacy_circle_personal','dydd_s2_legacy_circle_billing_state','dydd_s2_billing_request_scope','dydd_s2_billing_full_free','dydd_s2_circle_personal','dydd_s2_circle_billing_state')) loop
 execute format('revoke all on function %s from public,anon,authenticated',f.signature);execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $grants$;
