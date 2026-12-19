-- Negative evidence wins ties at millisecond application timestamps; stale positives cannot restore it.
-- Durable refund/dispute invalidation wins even when its provider read began before another check.
create or replace function public.dydd_s2_save_billing_entitlement(p_order uuid,p_subscription text,p_customer text,p_active boolean,p_paid boolean,p_expires timestamptz,p_checked timestamptz,p_invalidated boolean default false) returns void language plpgsql security invoker set search_path='' as $$
declare o public.dydd_s2_billing_orders%rowtype; e public.dydd_s2_billing_entitlements%rowtype;
begin
 select * into strict o from public.dydd_s2_billing_orders where id=p_order for update;
 if o.subscription_id is not null and o.subscription_id<>p_subscription then raise exception 'subscription mismatch'; end if;
 select * into e from public.dydd_s2_billing_entitlements where order_id=p_order;
 if e.checked_at is not null and e.checked_at>p_checked and not p_invalidated then return; end if;
 if e.checked_at=p_checked and p_active and not p_invalidated then return; end if;
 if p_invalidated and e.checked_at is not null then p_checked:=greatest(p_checked,e.checked_at); end if;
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
