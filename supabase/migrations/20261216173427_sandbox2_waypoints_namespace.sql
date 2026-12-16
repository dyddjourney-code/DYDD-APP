-- REVIEW ONLY: apply after core Sandbox2 email namespace. No subscriber/history copying.
begin;
create table public.dydd_s2_waypoints (like public.dydd_waypoints including all);
alter table public.dydd_s2_waypoints enable row level security;
revoke all on public.dydd_s2_waypoints from public,anon,authenticated;
grant all on public.dydd_s2_waypoints to service_role;
create table public.dydd_s2_waypoint_releases (like public.dydd_waypoint_releases including all);
alter table public.dydd_s2_waypoint_releases enable row level security;
revoke all on public.dydd_s2_waypoint_releases from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_releases to service_role;
create table public.dydd_s2_waypoint_subscriptions (like public.dydd_waypoint_subscriptions including all);
alter table public.dydd_s2_waypoint_subscriptions enable row level security;
revoke all on public.dydd_s2_waypoint_subscriptions from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_subscriptions to service_role;
create table public.dydd_s2_waypoint_confirmations (like public.dydd_waypoint_confirmations including all);
alter table public.dydd_s2_waypoint_confirmations enable row level security;
revoke all on public.dydd_s2_waypoint_confirmations from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_confirmations to service_role;
create table public.dydd_s2_waypoint_delivery_jobs (like public.dydd_waypoint_delivery_jobs including all);
alter table public.dydd_s2_waypoint_delivery_jobs enable row level security;
revoke all on public.dydd_s2_waypoint_delivery_jobs from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_delivery_jobs to service_role;
create table public.dydd_s2_waypoint_unsubscribe_tokens (like public.dydd_waypoint_unsubscribe_tokens including all);
alter table public.dydd_s2_waypoint_unsubscribe_tokens enable row level security;
revoke all on public.dydd_s2_waypoint_unsubscribe_tokens from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_unsubscribe_tokens to service_role;
create table public.dydd_s2_waypoint_personalization (like public.dydd_waypoint_personalization including all);
alter table public.dydd_s2_waypoint_personalization enable row level security;
revoke all on public.dydd_s2_waypoint_personalization from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_personalization to service_role;
create table public.dydd_s2_waypoint_social_plans (like public.dydd_waypoint_social_plans including all);
alter table public.dydd_s2_waypoint_social_plans enable row level security;
revoke all on public.dydd_s2_waypoint_social_plans from public,anon,authenticated;
grant all on public.dydd_s2_waypoint_social_plans to service_role;
alter table public.dydd_s2_waypoint_delivery_jobs add constraint dydd_waypoint_delivery_jobs_release_id_fkey_s2 FOREIGN KEY (release_id) REFERENCES dydd_s2_waypoint_releases(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_delivery_jobs add constraint dydd_waypoint_delivery_jobs_subscription_id_fkey_s2 FOREIGN KEY (subscription_id) REFERENCES dydd_s2_waypoint_subscriptions(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_personalization add constraint dydd_waypoint_personalization_subscription_id_fkey_s2 FOREIGN KEY (subscription_id) REFERENCES dydd_s2_waypoint_subscriptions(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_personalization add constraint dydd_waypoint_personalization_user_id_fkey_s2 FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_releases add constraint dydd_waypoint_releases_waypoint_id_fkey_s2 FOREIGN KEY (waypoint_id) REFERENCES dydd_s2_waypoints(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_social_plans add constraint dydd_waypoint_social_plans_release_id_fkey_s2 FOREIGN KEY (release_id) REFERENCES dydd_s2_waypoint_releases(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_subscriptions add constraint dydd_waypoint_subscriptions_user_id_fkey_s2 FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.dydd_s2_waypoint_unsubscribe_tokens add constraint dydd_waypoint_unsubscribe_tokens_subscription_id_fkey_s2 FOREIGN KEY (subscription_id) REFERENCES dydd_s2_waypoint_subscriptions(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_unsubscribe_tokens add constraint dydd_waypoint_unsubscribe_tokens_job_id_fkey_s2 FOREIGN KEY (job_id) REFERENCES dydd_s2_waypoint_delivery_jobs(id) ON DELETE CASCADE;
alter table public.dydd_s2_waypoint_confirmations add constraint dydd_waypoint_confirmations_user_id_fkey_s2 FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE TRIGGER set_dydd_waypoint_delivery_jobs_updated_at BEFORE UPDATE ON public.dydd_s2_waypoint_delivery_jobs FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_dydd_waypoint_personalization_updated_at BEFORE UPDATE ON public.dydd_s2_waypoint_personalization FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_dydd_waypoint_releases_updated_at BEFORE UPDATE ON public.dydd_s2_waypoint_releases FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_dydd_waypoint_social_plans_updated_at BEFORE UPDATE ON public.dydd_s2_waypoint_social_plans FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_dydd_waypoint_subscriptions_updated_at BEFORE UPDATE ON public.dydd_s2_waypoint_subscriptions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_dydd_waypoints_updated_at BEFORE UPDATE ON public.dydd_s2_waypoints FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE FUNCTION public.dydd_claim_waypoint_jobs_s2(batch_size integer DEFAULT 25)
 RETURNS SETOF dydd_s2_waypoint_delivery_jobs
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 update public.dydd_s2_waypoint_delivery_jobs set status='review',error_message='Retry limit or provider idempotency window exceeded; reconcile before retry.'
 where delivery_channel='email' and status in ('queued','processing','error') and (first_attempt_at < now()-interval '23 hours' or (attempts>=8 and status='error'));
 return query
 with candidates as (
 select j.id from public.dydd_s2_waypoint_delivery_jobs j
 join public.dydd_s2_waypoint_subscriptions s on s.id=j.subscription_id
 join public.dydd_s2_waypoint_releases r on r.id=j.release_id
 join public.dydd_s2_waypoints w on w.id=r.waypoint_id
 where j.delivery_channel='email' and s.status='active' and r.status in ('scheduled','released') and r.release_at<=now() and w.status='published'
 and s.confirmed_at is not null and s.confirmed_at<=r.release_at
 and r.release_at >= (select activated_at from public.dydd_s2_lifecycle_settings where id)
 and r.release_at>now()-interval '48 hours'
 and not exists(select 1 from public.dydd_email_suppressions x where x.email=lower(s.email))
 and j.attempts<8 and j.next_attempt_at<=now()
 and (j.status in ('queued','error') or (j.status='processing' and j.claimed_at<now()-interval '10 minutes'))
 order by j.queued_at limit least(greatest(batch_size,1),100) for update of j skip locked
 ) update public.dydd_s2_waypoint_delivery_jobs j set status='processing',claimed_at=now(),attempts=j.attempts+1,first_attempt_at=coalesce(j.first_attempt_at,now())
 from candidates c where j.id=c.id returning j.*;
end $function$
;
revoke all on function public.dydd_claim_waypoint_jobs_s2(batch_size integer) from public,anon,authenticated;
grant execute on function public.dydd_claim_waypoint_jobs_s2(batch_size integer) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_confirm_waypoint_subscription_s2(hashed_token text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c public.dydd_s2_waypoint_confirmations;
begin
 select * into c from public.dydd_s2_waypoint_confirmations where token_hash=hashed_token for update;
 if not found then return false; end if;
 if c.used_at is not null then return true; end if;
 if c.expires_at<=now() then return false; end if;
 insert into public.dydd_s2_waypoint_subscriptions(email,user_id,status,confirmed_at,source,preferences) values(c.email,c.user_id,'active',now(),'confirmed_app_signup',jsonb_build_object('delivery_day','Friday','delivery_time','8:00 AM Eastern'))
 on conflict(email) do update set status=case when dydd_s2_waypoint_subscriptions.status='bounced' then 'bounced' else 'active' end,confirmed_at=now(),user_id=coalesce(dydd_s2_waypoint_subscriptions.user_id,excluded.user_id);
 update public.dydd_s2_waypoint_confirmations set used_at=now() where id=c.id;
 return true;
end $function$
;
revoke all on function public.dydd_confirm_waypoint_subscription_s2(hashed_token text) from public,anon,authenticated;
grant execute on function public.dydd_confirm_waypoint_subscription_s2(hashed_token text) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_request_waypoint_confirmation_s2(recipient text, user_key uuid, hashed_token text, hashed_network text, sender_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare row public.dydd_s2_waypoint_confirmations;
begin
 perform pg_advisory_xact_lock(hashtextextended('s2-waypoint-confirmation:'||recipient,0));
 if exists(select 1 from public.dydd_s2_waypoint_confirmations where email=recipient and created_at>now()-interval '1 hour') or (select count(*) from public.dydd_s2_waypoint_confirmations where email=recipient and created_at>now()-interval '1 day')>=3 then return null; end if;
 if hashed_network is not null then
  perform pg_advisory_xact_lock(hashtextextended('s2-waypoint-confirmation-network:'||hashed_network,0));
  if (select count(*) from public.dydd_s2_waypoint_confirmations where network_hash=hashed_network and created_at>now()-interval '1 hour')>=10 then return null; end if;
 end if;
 insert into public.dydd_s2_waypoint_confirmations(email,user_id,token_hash,network_hash) values(recipient,user_key,hashed_token,hashed_network) returning * into row;
 insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,email,subject,body,scheduled_at,expires_at,context) values('application:'||(sender_payload->>'idempotencyKey'),'G02','service',recipient,sender_payload->>'subject',sender_payload->>'text',now(),least(row.expires_at,now()+interval '23 hours'),jsonb_build_object('kind','application','deliveryContext',jsonb_build_object('type','waypoint_confirmation','confirmationId',row.id),'senderInput',sender_payload,'deliveryKey',sender_payload->>'idempotencyKey'));
 return jsonb_build_object('id',row.id,'expires_at',row.expires_at);
end $function$
;
revoke all on function public.dydd_request_waypoint_confirmation_s2(recipient text, user_key uuid, hashed_token text, hashed_network text, sender_payload jsonb) from public,anon,authenticated;
grant execute on function public.dydd_request_waypoint_confirmation_s2(recipient text, user_key uuid, hashed_token text, hashed_network text, sender_payload jsonb) to service_role;
-- Only approved definitions supporting still-future schedules; no past releases or social posts.
insert into public.dydd_s2_waypoints select w.* from public.dydd_waypoints w
where w.status='published' and exists(select 1 from public.dydd_waypoint_releases r where r.waypoint_id=w.id and r.status='scheduled' and r.release_at>greatest(now(),(select activated_at from public.dydd_s2_lifecycle_settings where id)));
insert into public.dydd_s2_waypoint_releases select r.* from public.dydd_waypoint_releases r join public.dydd_s2_waypoints w on w.id=r.waypoint_id
where r.status='scheduled' and r.release_at>greatest(now(),(select activated_at from public.dydd_s2_lifecycle_settings where id));

-- Recheck live eligibility immediately before transport; never writes a shared queue/status.
create or replace function public.dydd_authorize_waypoint_send_s2(job_key uuid, attempt_number integer, recipient text)
returns jsonb language plpgsql set search_path='' as $$
declare j public.dydd_s2_waypoint_delivery_jobs; s public.dydd_s2_waypoint_subscriptions; r public.dydd_s2_waypoint_releases; settings public.dydd_s2_lifecycle_settings;
begin
 select * into settings from public.dydd_s2_lifecycle_settings where id for share;
 select * into j from public.dydd_s2_waypoint_delivery_jobs where id=job_key for update;
 if not found or j.status<>'processing' or j.attempts<>attempt_number or j.delivery_channel<>'email' then return jsonb_build_object('authorized',false,'reason','Delivery claim changed.'); end if;
 if settings.id is null or settings.paused or settings.optional_paused then return jsonb_build_object('authorized',false,'defer',true,'reason','Communication is paused.'); end if;
 select * into s from public.dydd_s2_waypoint_subscriptions where id=j.subscription_id for share;
 select * into r from public.dydd_s2_waypoint_releases where id=j.release_id for share;
 if s.id is null or s.status<>'active' or s.email is distinct from recipient or s.confirmed_at is null or s.confirmed_at>r.release_at then return jsonb_build_object('authorized',false,'reason','Subscription is no longer eligible.'); end if;
 if r.id is null or r.status not in ('scheduled','released') or r.release_at>now() or r.release_at<settings.activated_at or r.release_at<=now()-interval '48 hours' or not exists(select 1 from public.dydd_s2_waypoints w where w.id=r.waypoint_id and w.status='published') then return jsonb_build_object('authorized',false,'reason','Release is no longer eligible.'); end if;
 if exists(select 1 from public.dydd_email_suppressions where email=lower(s.email)) or exists(select 1 from public.dydd_email_preferences where email=lower(s.email) and optional_disabled) then return jsonb_build_object('authorized',false,'reason','Optional email disabled or suppressed.'); end if;
 return jsonb_build_object('authorized',true);
end;$$;
revoke all on function public.dydd_authorize_waypoint_send_s2(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.dydd_authorize_waypoint_send_s2(uuid,integer,text) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_record_email_event_s2(event_key text, email_id text, kind text, happened_at timestamp with time zone)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare m public.dydd_s2_email_messages; next_status text;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(email_id,0));
 select * into m from public.dydd_s2_email_messages where provider_id=email_id for update;
 insert into public.dydd_s2_email_events(event_id,provider_id,event_type,occurred_at,message_id) values(event_key,email_id,kind,happened_at,m.id) on conflict(event_id) do update set message_id=excluded.message_id where public.dydd_s2_email_events.message_id is null and excluded.message_id is not null;
 if not found then return false; end if;
 next_status := case kind when 'email.delivered' then 'delivered' when 'email.bounced' then 'bounced' when 'email.failed' then 'failed' when 'email.complained' then 'complained' when 'email.delivery_delayed' then 'delayed' when 'email.sent' then 'accepted' else null end;
 if m.id is not null and next_status is not null then
   if next_status in ('bounced','complained') then
    insert into public.dydd_email_suppressions(email,reason) values(lower(m.recipient),next_status) on conflict(email) do update set reason=excluded.reason;
    update public.dydd_s2_waypoint_subscriptions set status='bounced' where lower(email)=lower(m.recipient) and status='active';
   end if;
   if m.status not in ('bounced','complained','failed') or next_status='complained' then
    if next_status in ('bounced','complained','failed') or ((m.last_event_at is null or happened_at>=m.last_event_at) and not(m.status='delivered' and next_status in ('accepted','delayed'))) then
     update public.dydd_s2_email_messages set status=next_status,last_event_at=happened_at,updated_at=now() where id=m.id;
    end if;
   end if;
 end if;
 return true;
end $function$
;
notify pgrst,'reload schema';
commit;
