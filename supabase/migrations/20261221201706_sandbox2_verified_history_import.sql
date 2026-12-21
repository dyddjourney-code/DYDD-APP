-- Shared sandbox only; no production schema or data changes. Service-role RPC,
-- never a client claim API. Atomic/serialized insert-only copy; no notifications.
create schema if not exists dydd_s2_history_private;
revoke all on schema dydd_s2_history_private from public, anon, authenticated;
grant usage on schema dydd_s2_history_private to service_role;
create or replace function dydd_s2_history_private.confirmed_recipient(target_user uuid, verified_email text)
returns boolean language sql stable security definer set search_path = '' as $verified$
  select exists(select 1 from auth.users u where u.id=target_user and lower(trim(u.email))=verified_email
    and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false));
$verified$;
revoke all on function dydd_s2_history_private.confirmed_recipient(uuid,text) from public, anon, authenticated;
grant execute on function dydd_s2_history_private.confirmed_recipient(uuid,text) to service_role;
create or replace function public.dydd_s2_import_verified_history(
  target_user uuid, verified_email text, source_participant jsonb, source_reports jsonb
) returns integer language plpgsql security invoker set search_path = '' as $$
declare
  p public.assessment_participants;
  r public.assessment_snapshots;
  existing public.assessment_snapshots;
  target_participant uuid;
  inserted integer := 0;
  copied_ids uuid[] := '{}';
begin
  if current_user <> 'service_role' then raise exception 'Service role required'; end if;
  if not dydd_s2_history_private.confirmed_recipient(target_user,verified_email)
    or not exists(select 1 from public.dydd_s2_beta_invitations i where i.environment='sandbox2'
      and i.recipient_email=verified_email and i.redeemed_by=target_user and i.revoked_at is null)
    or (source_participant->>'normalized_email') is distinct from verified_email
    or jsonb_typeof(source_reports) is distinct from 'array' then raise exception 'Verified recipient required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(target_user::text,0));
  select * into p from jsonb_populate_record(null::public.assessment_participants, source_participant);
  select id into target_participant from public.assessment_participants where user_id=target_user;
  if target_participant is null then
    if exists(select 1 from public.assessment_participants where (id=p.id or normalized_email=verified_email)
      and user_id is distinct from target_user and user_id is not null) then raise exception 'Participant ownership conflict'; end if;
    select id into target_participant from public.assessment_participants where normalized_email=verified_email and user_id is null;
    if target_participant is not null then
      update public.assessment_participants set user_id=target_user where id=target_participant and user_id is null;
    else
      p.user_id := target_user;
      insert into public.assessment_participants select p.*;
      target_participant := p.id;
    end if;
  end if;
  for r in select * from jsonb_populate_recordset(null::public.assessment_snapshots, source_reports) loop
    if (r.participant_id is distinct from p.id and not (r.participant_id is null and r.user_id is not null
      and r.user_id = (source_participant->>'user_id')::uuid)) or (r.user_id is not null and r.user_id is distinct from (source_participant->>'user_id')::uuid) then raise exception 'Source ownership conflict'; end if;
    r.user_id := target_user;
    r.participant_id := target_participant;
    select * into existing from public.assessment_snapshots where id=r.id;
    if not found and r.source_response_id is not null then
      select * into existing from public.assessment_snapshots where assessment_type=r.assessment_type
        and source is not distinct from r.source and source_response_id=r.source_response_id;
    end if;
    if found then
      -- Never replace newer local content or silently acquire foreign report IDs.
      if (existing.user_id is not null and existing.user_id is distinct from target_user) or existing.participant_id is distinct from target_participant
        then raise exception 'Report ownership conflict'; end if;
    else
      insert into public.assessment_snapshots select r.*;
      copied_ids := array_append(copied_ids,r.id);
      inserted := inserted+1;
    end if;
  end loop;
  update public.dydd_s2_lifecycle_events set processed_at=now(),error_message='Historical import; no notification authorized.'
    where kind='report_ready' and user_id=target_user and source_id=any(copied_ids::text[]) and processed_at is null;
  return inserted;
end $$;
revoke all on function public.dydd_s2_import_verified_history(uuid,text,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.dydd_s2_import_verified_history(uuid,text,jsonb,jsonb) to service_role;
