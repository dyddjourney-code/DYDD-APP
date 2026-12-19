-- service_role intentionally cannot read auth.users. Narrow boolean predicate,
-- unexposed private schema, pinned search_path and no browser EXECUTE/USAGE.
create schema dydd_s2_billing_private;
revoke all on schema dydd_s2_billing_private from public,anon,authenticated;
grant usage on schema dydd_s2_billing_private to service_role;
create function dydd_s2_billing_private.verified_identity(who uuid,recipient text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=who and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and lower(btrim(u.email))=recipient);
$$;
revoke all on function dydd_s2_billing_private.verified_identity(uuid,text) from public,anon,authenticated;
grant execute on function dydd_s2_billing_private.verified_identity(uuid,text) to service_role;
create or replace function public.dydd_s2_billing_full_free(who uuid) returns boolean language sql stable security invoker set search_path='' as $$
 select (who='bf8d59a6-69f6-4b30-82ad-fa722c3879a4'::uuid and dydd_s2_billing_private.verified_identity(who,'willoughby.john@gmail.com')) or exists(
 select 1 from public.dydd_s2_beta_invitations i where i.environment='sandbox2' and i.revoked_at is null and (i.redeemed_by is null or i.redeemed_by=who) and dydd_s2_billing_private.verified_identity(who,i.recipient_email));
$$;
