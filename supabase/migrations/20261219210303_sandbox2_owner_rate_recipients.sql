-- Owner-selected paid-rate invitation, NOT a free beta grant. Exact verified email binds once.
alter table public.dydd_s2_billing_owner_assignments alter column user_id drop not null;
alter table public.dydd_s2_billing_owner_assignments add column recipient_email text check(recipient_email=lower(btrim(recipient_email)) and recipient_email like '%@%' and length(recipient_email)<=254);
alter table public.dydd_s2_billing_owner_assignments add constraint s2_rate_identity_required check(user_id is not null or recipient_email is not null);
create index on public.dydd_s2_billing_owner_assignments(recipient_email,created_at desc,id);
create function public.dydd_s2_assign_discount_rate(p_actor uuid,p_user uuid,p_email text,p_enabled boolean,p_reason text) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid;
begin
 if p_email is null then raise exception 'Exact recipient required'; end if;
 perform pg_advisory_xact_lock(hashtextextended('s2-owner-rate:'||lower(btrim(p_email)),0));
 insert into public.dydd_s2_billing_owner_assignments(actor_id,user_id,recipient_email,enabled,reason) values(p_actor,p_user,lower(btrim(p_email)),p_enabled,p_reason) returning id into v_id;
 return v_id;
end $$;
revoke all on function public.dydd_s2_assign_discount_rate(uuid,uuid,text,boolean,text) from public,anon,authenticated;
grant execute on function public.dydd_s2_assign_discount_rate(uuid,uuid,text,boolean,text) to service_role;
