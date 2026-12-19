-- Additive Sandbox2-only TEST namespace. No legacy ledger/schema changes.
create table public.dydd_s2_billing_owner_assignments (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
 actor_id uuid not null references auth.users(id), enabled boolean not null, reason text not null check(length(reason) between 8 and 500),
 environment text not null default 'sandbox2' check(environment='sandbox2'), created_at timestamptz not null default clock_timestamp()
);
create index on public.dydd_s2_billing_owner_assignments(user_id,created_at desc,id);
create table public.dydd_s2_billing_orders (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),
 capability text not null check(capability in ('base','circles')),catalog_key text not null,price_id text not null,product_id text not null,
 amount integer not null check(amount>0),currency text not null default 'usd' check(currency='usd'),interval text not null check(interval in ('month','year')),
 tier text not null check(tier in ('standard','owner_selected','ten_paying')),owner_assignment_id uuid references public.dydd_s2_billing_owner_assignments(id),qualifying_count integer not null default 0,
 checkout_session_id text unique,subscription_id text unique,customer_id text,
 status text not null default 'open' check(status in ('open','paid','expired','ended','revoked')),revoked_at timestamptz,
 created_at timestamptz not null default clock_timestamp(),updated_at timestamptz not null default clock_timestamp(),
 check(tier<>'owner_selected' or owner_assignment_id is not null)
);
create unique index dydd_s2_one_open_or_paid_family on public.dydd_s2_billing_orders(user_id,capability) where status in ('open','paid');
create table public.dydd_s2_billing_entitlements (
 order_id uuid primary key references public.dydd_s2_billing_orders(id),user_id uuid not null references auth.users(id),
 capability text not null check(capability in ('base','circles')),subscription_id text not null unique,
 active boolean not null,paid boolean not null,expires_at timestamptz,paid_through timestamptz,checked_at timestamptz not null,invalidated boolean not null default false
);
create table public.dydd_s2_billing_events(id text primary key,type text not null,created_at timestamptz not null default clock_timestamp());
create table public.dydd_s2_billing_renewals(invoice_id text primary key,order_id uuid not null references public.dydd_s2_billing_orders(id),qualifying_count integer not null,expected_amount integer not null,status text not null check(status in ('pending','applied','review')),created_at timestamptz not null default clock_timestamp());
-- Atomic audited server-only assignment; caller must independently verify trusted owner identity.
create function public.dydd_s2_assign_owner_discount(p_actor uuid,p_user uuid,p_enabled boolean,p_reason text) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended('s2-owner-discount:'||p_user::text,0));
 insert into public.dydd_s2_billing_owner_assignments(actor_id,user_id,enabled,reason) values(p_actor,p_user,p_enabled,p_reason) returning id into v_id;
 return v_id;
end $$;
-- Monotonic checked-at ordering and durable invalidation prevent concurrent/stale restore.
create function public.dydd_s2_save_billing_entitlement(p_order uuid,p_subscription text,p_customer text,p_active boolean,p_paid boolean,p_expires timestamptz,p_checked timestamptz,p_invalidated boolean default false) returns void language plpgsql security invoker set search_path='' as $$
declare o public.dydd_s2_billing_orders%rowtype; e public.dydd_s2_billing_entitlements%rowtype;
begin
 select * into strict o from public.dydd_s2_billing_orders where id=p_order for update;
 if o.subscription_id is not null and o.subscription_id<>p_subscription then raise exception 'subscription mismatch'; end if;
 select * into e from public.dydd_s2_billing_entitlements where order_id=p_order;
 if e.checked_at is not null and e.checked_at>p_checked then return; end if;
 if o.status='revoked' or e.invalidated then p_active:=false; p_paid:=false; p_invalidated:=true; end if;
 if p_invalidated then p_active:=false; p_paid:=false; end if;
 if p_active and (not p_paid or p_expires is null or p_expires<=clock_timestamp()) then raise exception 'invalid paid period'; end if;
 update public.dydd_s2_billing_orders set subscription_id=p_subscription,customer_id=p_customer,
 status=case when p_invalidated then 'revoked' when p_expires<=clock_timestamp() then 'ended' else 'paid' end,
 revoked_at=case when p_invalidated then coalesce(revoked_at,clock_timestamp()) else revoked_at end,updated_at=clock_timestamp() where id=p_order;
 insert into public.dydd_s2_billing_entitlements(order_id,user_id,capability,subscription_id,active,paid,expires_at,paid_through,checked_at,invalidated)
 values(o.id,o.user_id,o.capability,p_subscription,p_active,p_paid,p_expires,case when p_paid then p_expires else null end,p_checked,p_invalidated)
 on conflict(order_id) do update set active=excluded.active,paid=excluded.paid,expires_at=excluded.expires_at,
 paid_through=case when excluded.paid then greatest(public.dydd_s2_billing_entitlements.paid_through,excluded.paid_through) when excluded.invalidated then null else public.dydd_s2_billing_entitlements.paid_through end,
 checked_at=excluded.checked_at,invalidated=excluded.invalidated;
end $$;
-- Same accepted roster, explicit leader attribution, one-person credit and paid-only rules.
create function public.dydd_s2_qualifying_participants(leader uuid) returns integer language sql stable security invoker set search_path='' as $$
 with attributed as (
 select m.user_id,p.user_id leader_id,row_number() over(partition by m.user_id order by m.accepted_at,m.id) n
 from public.dydd_circle_memberships m join public.journey_circle_plans p on p.id=m.circle_id
 left join public.dydd_test_leader_credits choice on choice.participant_id=m.user_id
 where (choice.participant_id is null or choice.leader_id=p.user_id) and m.status='accepted' and m.accepted_at is not null and m.user_id is not null and p.status='active'
 and p.user_id is not null and m.user_id<>p.user_id and p.plan->>'format'<>'Couple'
 and exists(select 1 from jsonb_array_elements(p.plan->'participants') x where lower(x->>'email')=m.email)
 ) select count(*)::integer from attributed a where a.n=1 and a.leader_id=leader and (
 exists(select 1 from public.dydd_test_billing_entitlements e join public.dydd_test_billing_orders o on o.id=e.order_id where e.user_id=a.user_id and e.capability='personal' and e.active and e.paid and e.expires_at>now() and o.status<>'revoked')
 or exists(select 1 from public.dydd_s2_billing_entitlements e join public.dydd_s2_billing_orders o on o.id=e.order_id where e.user_id=a.user_id and e.capability='base' and e.active and e.paid and e.expires_at>now() and e.paid_through>now() and not e.invalidated and o.status='paid')
 );
$$;
alter table public.dydd_s2_billing_owner_assignments enable row level security;
alter table public.dydd_s2_billing_orders enable row level security;
alter table public.dydd_s2_billing_entitlements enable row level security;
alter table public.dydd_s2_billing_events enable row level security;
alter table public.dydd_s2_billing_renewals enable row level security;
revoke all on public.dydd_s2_billing_owner_assignments,public.dydd_s2_billing_orders,public.dydd_s2_billing_entitlements,public.dydd_s2_billing_events,public.dydd_s2_billing_renewals from public,anon,authenticated;
grant all on public.dydd_s2_billing_owner_assignments,public.dydd_s2_billing_orders,public.dydd_s2_billing_entitlements,public.dydd_s2_billing_events,public.dydd_s2_billing_renewals to service_role;
revoke all on function public.dydd_s2_assign_owner_discount(uuid,uuid,boolean,text),public.dydd_s2_save_billing_entitlement(uuid,text,text,boolean,boolean,timestamptz,timestamptz,boolean),public.dydd_s2_qualifying_participants(uuid) from public,anon,authenticated;
grant execute on function public.dydd_s2_assign_owner_discount(uuid,uuid,boolean,text),public.dydd_s2_save_billing_entitlement(uuid,text,text,boolean,boolean,timestamptz,timestamptz,boolean),public.dydd_s2_qualifying_participants(uuid) to service_role;
