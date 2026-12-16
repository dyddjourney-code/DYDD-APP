-- Sandbox2-only empty lifecycle namespace. Legacy rows/functions are preserved.
begin;
create table public.dydd_s2_lifecycle_settings (like public.dydd_lifecycle_settings including all);
alter table public.dydd_s2_lifecycle_settings enable row level security;
revoke all on public.dydd_s2_lifecycle_settings from public,anon,authenticated;
grant all on public.dydd_s2_lifecycle_settings to service_role;
create table public.dydd_s2_lifecycle_events (like public.dydd_lifecycle_events including all);
alter table public.dydd_s2_lifecycle_events enable row level security;
revoke all on public.dydd_s2_lifecycle_events from public,anon,authenticated;
grant all on public.dydd_s2_lifecycle_events to service_role;
create table public.dydd_s2_lifecycle_jobs (like public.dydd_lifecycle_jobs including all);
alter table public.dydd_s2_lifecycle_jobs enable row level security;
revoke all on public.dydd_s2_lifecycle_jobs from public,anon,authenticated;
grant all on public.dydd_s2_lifecycle_jobs to service_role;
create table public.dydd_s2_email_messages (like public.dydd_email_messages including all);
alter table public.dydd_s2_email_messages enable row level security;
revoke all on public.dydd_s2_email_messages from public,anon,authenticated;
grant all on public.dydd_s2_email_messages to service_role;
create table public.dydd_s2_email_events (like public.dydd_email_events including all);
alter table public.dydd_s2_email_events enable row level security;
revoke all on public.dydd_s2_email_events from public,anon,authenticated;
grant all on public.dydd_s2_email_events to service_role;
alter table public.dydd_s2_email_events add constraint dydd_email_events_message_id_fkey_s2 FOREIGN KEY (message_id) REFERENCES dydd_s2_email_messages(id);
alter table public.dydd_s2_lifecycle_events add constraint dydd_lifecycle_events_user_id_fkey_s2 FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.dydd_s2_lifecycle_jobs add constraint dydd_lifecycle_jobs_user_id_fkey_s2 FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.dydd_s2_lifecycle_jobs add constraint dydd_lifecycle_jobs_circle_id_fkey_s2 FOREIGN KEY (circle_id) REFERENCES journey_circle_plans(id) ON DELETE CASCADE;
alter table public.dydd_s2_lifecycle_jobs add constraint dydd_lifecycle_jobs_campaign_id_fkey_s2 FOREIGN KEY (campaign_id) REFERENCES dydd_circle_campaigns(id) ON DELETE CASCADE;
alter table public.dydd_s2_lifecycle_jobs add constraint dydd_lifecycle_jobs_draft_id_fkey_s2 FOREIGN KEY (draft_id) REFERENCES dydd_circle_message_drafts(id);
alter table public.dydd_s2_lifecycle_jobs add constraint dydd_lifecycle_jobs_membership_id_fkey_s2 FOREIGN KEY (membership_id) REFERENCES dydd_circle_memberships(id);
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
    update public.dydd_waypoint_subscriptions set status='bounced' where lower(email)=lower(m.recipient) and status='active';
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
revoke all on function public.dydd_record_email_event_s2(text, text, text, timestamp with time zone) from public,anon,authenticated;
grant execute on function public.dydd_record_email_event_s2(text, text, text, timestamp with time zone) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_accept_email_message_s2(message_key uuid, email_id text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare e public.dydd_s2_email_events;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(email_id,0));
 update public.dydd_s2_email_messages set provider_id=email_id,status='accepted',updated_at=now(),error_message=null
 where id=message_key and provider_id is null;
 if not exists(select 1 from public.dydd_s2_email_messages where id=message_key and provider_id=email_id) then return false; end if;
 for e in select * from public.dydd_s2_email_events where provider_id=email_id and message_id is null order by occurred_at loop
  perform public.dydd_record_email_event_s2(e.event_id,e.provider_id,e.event_type,e.occurred_at);
 end loop;
 return true;
end $function$
;
revoke all on function public.dydd_accept_email_message_s2(uuid, text) from public,anon,authenticated;
grant execute on function public.dydd_accept_email_message_s2(uuid, text) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_claim_lifecycle_jobs_s2(batch_size integer DEFAULT 10)
 RETURNS SETOF dydd_s2_lifecycle_jobs
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
 if (select paused from public.dydd_s2_lifecycle_settings where id) then return; end if;
 update public.dydd_s2_lifecycle_jobs set status='review',error_message='Expired after an attempted send; reconcile provider acceptance, never replay stale content.'
  where (status='retry' or status in ('processing','submitting') and claimed_at<now()-interval '10 minutes') and first_attempt_at is not null and expires_at<=now();
 update public.dydd_s2_lifecycle_jobs set status='skipped',error_message='Message expired; stale backlog is never sent.'
  where (status in ('queued','retry') or status='processing' and claimed_at<now()-interval '10 minutes') and expires_at<=now();
 update public.dydd_s2_lifecycle_jobs set status='review',error_message='Reconcile provider acceptance before retry beyond idempotency window.'
  where (status='retry' or status in ('processing','submitting') and claimed_at<now()-interval '10 minutes') and first_attempt_at<now()-interval '23 hours';
 update public.dydd_s2_lifecycle_jobs set status=case when send_authorized_at is not null then 'review' else 'failed' end,error_message='Retry limit reached; reconcile any ambiguous provider submission.' where (status='retry' or status in ('processing','submitting') and claimed_at<now()-interval '10 minutes') and attempts>=8;
 return query with picked as (
  select id from public.dydd_s2_lifecycle_jobs where scheduled_at<=now() and expires_at>now() and next_attempt_at<=now()
  and (status in ('queued','retry') or status in ('processing','submitting') and claimed_at<now()-interval '10 minutes') and attempts<8
  order by scheduled_at,id for update skip locked limit greatest(1,least(batch_size,50))
 ) update public.dydd_s2_lifecycle_jobs j set status='processing',attempts=j.attempts+1,claimed_at=now(),claim_token=gen_random_uuid(),first_attempt_at=coalesce(j.first_attempt_at,now())
 from picked where j.id=picked.id returning j.*;
end $function$
;
revoke all on function public.dydd_claim_lifecycle_jobs_s2(integer) from public,anon,authenticated;
grant execute on function public.dydd_claim_lifecycle_jobs_s2(integer) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_finalize_circle_campaign_s2(campaign_key uuid, actor_user uuid, actor_scope text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c public.dydd_circle_campaigns; p public.journey_circle_plans; n integer;
begin
 select * into c from public.dydd_circle_campaigns where id=campaign_key;
 if not found then raise exception 'Campaign not found'; end if;
 select * into p from public.journey_circle_plans where id=c.circle_id for update;
 select * into c from public.dydd_circle_campaigns where id=campaign_key for update;
 if not coalesce((actor_user is not null and p.user_id=actor_user) or (actor_user is null and actor_scope is not null and p.preview_scope=actor_scope),false) then raise exception 'Creator authorization required'; end if;
 if p.status<>'active' or p.revision<>c.circle_revision or p.plan<>c.plan_snapshot or c.status='superseded' then raise exception 'Schedule changed; regenerate and approve the current messages'; end if;
 if not exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id) or exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id and approved_at is null and excluded_at is null) then raise exception 'Approve or exclude every written message first'; end if;
 if not exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id and template_id='E02' and expires_at>now()) then raise exception 'Choose at least one future meeting before finalizing'; end if;
 update public.dydd_circle_campaigns set status='finalized',finalized_at=coalesce(finalized_at,now()) where id=c.id;
 n:=public.dydd_queue_circle_member_messages_s2(c.id,null);
 return jsonb_build_object('finalized',true,'queued',n,'preview',p.user_id is null);
end $function$
;
revoke all on function public.dydd_finalize_circle_campaign_s2(uuid, uuid, text) from public,anon,authenticated;
grant execute on function public.dydd_finalize_circle_campaign_s2(uuid, uuid, text) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_issue_circle_invitation_s2(campaign_key uuid, actor_user uuid, recipient text, person_name text, new_token_hash text, expires timestamp with time zone, invitation_url text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c public.dydd_circle_campaigns; p public.journey_circle_plans; m public.dydd_circle_memberships; created uuid; d public.dydd_circle_message_drafts; reminder public.dydd_circle_message_drafts;
begin
 select * into c from public.dydd_circle_campaigns where id=campaign_key;
 select * into p from public.journey_circle_plans where id=c.circle_id for share;
 select * into c from public.dydd_circle_campaigns where id=campaign_key for share;
 if actor_user is null or p.user_id is distinct from actor_user or p.status<>'active' or p.revision<>c.circle_revision or c.status<>'finalized' then raise exception 'Creator and finalized current schedule required'; end if;
 if not exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id and message_key='invitation' and approved_at is not null and excluded_at is null) then raise exception 'Approved invitation required'; end if;
 if not exists(select 1 from jsonb_array_elements(p.plan->'participants') v where lower(v->>'email')=recipient) then raise exception 'Recipient not in current roster'; end if;
 insert into public.dydd_circle_memberships(circle_id,email,display_name,token_hash,expires_at) values(p.id,recipient,person_name,new_token_hash,expires) on conflict(circle_id,email) do nothing returning id into created;
 select * into m from public.dydd_circle_memberships where circle_id=p.id and email=recipient for update;
 if created is null then
  if m.status not in ('invited','expired') or m.invited_at>now()-interval '24 hours' then return null; end if;
  update public.dydd_circle_memberships set status='invited',token_hash=new_token_hash,expires_at=expires,invited_at=now(),display_name=person_name where id=m.id returning * into m;
 end if;
 select * into d from public.dydd_circle_message_drafts where campaign_id=c.id and message_key='invitation';
 insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,email,circle_id,campaign_id,draft_id,membership_id,subject,body,scheduled_at,expires_at,context)
 values('circle-invite:'||m.id||':'||new_token_hash,'D01','service',recipient,p.id,c.id,d.id,m.id,d.subject,replace(d.body,'{{invitation_url}}',invitation_url),now(),expires,jsonb_build_object('kind','invitation','tokenHash',new_token_hash,'draftRevision',d.revision)) on conflict(event_key) do nothing;
 select * into reminder from public.dydd_circle_message_drafts where campaign_id=c.id and message_key='invitation-reminder' and approved_at is not null and excluded_at is null;
 if found and now()+interval '4 days'<reminder.expires_at then
  insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,email,circle_id,campaign_id,draft_id,membership_id,subject,body,scheduled_at,expires_at,context)
  values('circle-invite-reminder:'||m.id,'D02','service',recipient,p.id,c.id,reminder.id,m.id,reminder.subject,replace(reminder.body,'{{invitation_url}}',invitation_url),now()+interval '4 days',reminder.expires_at,jsonb_build_object('kind','invitation','tokenHash',new_token_hash,'draftRevision',reminder.revision)) on conflict(event_key) do nothing;
 end if;
 return to_jsonb(m);
end $function$
;
revoke all on function public.dydd_issue_circle_invitation_s2(uuid, uuid, text, text, text, timestamp with time zone, text) from public,anon,authenticated;
grant execute on function public.dydd_issue_circle_invitation_s2(uuid, uuid, text, text, text, timestamp with time zone, text) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_request_waypoint_confirmation_s2(recipient text, user_key uuid, hashed_token text, hashed_network text, sender_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare row public.dydd_waypoint_confirmations;
begin
 perform pg_advisory_xact_lock(hashtextextended('waypoint-confirmation:'||recipient,0));
 if exists(select 1 from public.dydd_waypoint_confirmations where email=recipient and created_at>now()-interval '1 hour') or (select count(*) from public.dydd_waypoint_confirmations where email=recipient and created_at>now()-interval '1 day')>=3 then return null; end if;
 if hashed_network is not null then
  perform pg_advisory_xact_lock(hashtextextended('waypoint-confirmation-network:'||hashed_network,0));
  if (select count(*) from public.dydd_waypoint_confirmations where network_hash=hashed_network and created_at>now()-interval '1 hour')>=10 then return null; end if;
 end if;
 insert into public.dydd_waypoint_confirmations(email,user_id,token_hash,network_hash) values(recipient,user_key,hashed_token,hashed_network) returning * into row;
 insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,email,subject,body,scheduled_at,expires_at,context) values('application:'||(sender_payload->>'idempotencyKey'),'G02','service',recipient,sender_payload->>'subject',sender_payload->>'text',now(),least(row.expires_at,now()+interval '23 hours'),jsonb_build_object('kind','application','deliveryContext',jsonb_build_object('type','waypoint_confirmation','confirmationId',row.id),'senderInput',sender_payload,'deliveryKey',sender_payload->>'idempotencyKey'));
 return jsonb_build_object('id',row.id,'expires_at',row.expires_at);
end $function$
;
revoke all on function public.dydd_request_waypoint_confirmation_s2(text, uuid, text, text, jsonb) from public,anon,authenticated;
grant execute on function public.dydd_request_waypoint_confirmation_s2(text, uuid, text, text, jsonb) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_authorize_lifecycle_send_s2(job_key uuid, lease_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare j public.dydd_s2_lifecycle_jobs; c public.dydd_circle_campaigns; p public.journey_circle_plans; d public.dydd_circle_message_drafts; m public.dydd_circle_memberships; pref public.dydd_email_preferences; settings public.dydd_s2_lifecycle_settings; count_week integer; last_optional timestamptz;
begin
 -- One brief settings-row reservation serializes cadence authorization, not network I/O.
 select * into settings from public.dydd_s2_lifecycle_settings where id for update;
 select * into j from public.dydd_s2_lifecycle_jobs where id=job_key;
 if j.circle_id is not null then
  select * into p from public.journey_circle_plans where id=j.circle_id for share;
  select * into c from public.dydd_circle_campaigns where id=j.campaign_id for share;
  select * into d from public.dydd_circle_message_drafts where id=j.draft_id for share;
  if j.membership_id is not null then select * into m from public.dydd_circle_memberships where id=j.membership_id for share; end if;
 end if;
 select * into j from public.dydd_s2_lifecycle_jobs where id=job_key for update;
 if not found or j.status<>'processing' or j.claim_token is distinct from lease_token then return jsonb_build_object('authorized',false,'lostClaim',true); end if;
 if j.expires_at<=now() then return jsonb_build_object('authorized',false,'stop','Message expired before provider submission.'); end if;
 if settings.paused or (j.category<>'service' and settings.optional_paused) then return jsonb_build_object('authorized',false,'defer',true,'reason','Communication is paused.'); end if;
 select * into pref from public.dydd_email_preferences where email=j.email for share;
 if j.category<>'service' and (pref.optional_disabled or j.category='learning' and not coalesce(pref.learning,false) or j.category='growth' and not coalesce(pref.growth,false)) then return jsonb_build_object('authorized',false,'stop','Email preference changed before submission.'); end if;
 if exists(select 1 from public.dydd_email_suppressions where email=j.email) then return jsonb_build_object('authorized',false,'stop','Delivery is suppressed.'); end if;
 -- Revalidate the persisted report and recipient under row locks before authorizing network submission.
 if j.context->>'kind'='application' and j.context->'deliveryContext'->>'type' in ('assessment_report','spiritual_report') then
  if not exists(
   select 1 from public.assessment_snapshots snap
   left join public.assessment_participants participant on participant.id=snap.participant_id
   left join auth.users account on account.id=snap.user_id
   where snap.id::text=j.context->'deliveryContext'->>'snapshotId'
   and snap.assessment_type=j.context->'deliveryContext'->>'assessmentType'
   and snap.scores->'pdfMonkey'->>'status' in ('ready','success')
   and (coalesce(j.context->'deliveryContext'->>'reportUrl','')='' or j.context->'deliveryContext'->>'reportUrl'=coalesce(snap.scores->>'reportAccessUrl',snap.scores->'pdfMonkey'->>'reportAccessUrl'))
   and (lower(participant.normalized_email)=j.email or lower(account.email)=j.email and account.email_confirmed_at is not null)
   and (coalesce(j.context->'deliveryContext'->>'userId','')='' or snap.user_id::text=j.context->'deliveryContext'->>'userId')
   for share of snap
  ) then return jsonb_build_object('authorized',false,'stop','Persisted report artifact or recipient changed.'); end if;
  if j.context->'deliveryContext'->>'type'='spiritual_report' and not exists(
   select 1 from public.spiritual_gifts_sessions session
   where session.id::text=j.context->'deliveryContext'->>'sessionId'
   and session.result_snapshot_id::text=j.context->'deliveryContext'->>'snapshotId'
   and lower(session.participant_email)=j.email and session.report_status in ('ready','sent') and session.session_status='completed'
   for share
  ) then return jsonb_build_object('authorized',false,'stop','Spiritual Gifts session changed before submission.'); end if;
 end if;
 if j.circle_id is not null then
  if j.category='circle' and exists(select 1 from public.dydd_circle_email_preferences where circle_id=j.circle_id and email=j.email and not reminders) then return jsonb_build_object('authorized',false,'stop','Circle email preference is disabled.'); end if;
  select * into p from public.journey_circle_plans where id=j.circle_id for share;
  select * into c from public.dydd_circle_campaigns where id=j.campaign_id for share;
  select * into d from public.dydd_circle_message_drafts where id=j.draft_id for share;
  if p.id is null or c.id is null or c.circle_id is distinct from p.id or p.plan is distinct from c.plan_snapshot or p.status<>'active' or p.revision<>c.circle_revision or c.status='superseded' or (j.context ? 'announcementId' and not exists(select 1 from public.dydd_circle_announcements where id=(j.context->>'announcementId')::uuid and campaign_id=c.id and status='published' and approved_at is not null)) or (not (j.context ? 'announcementId') and (d.id is null or d.campaign_id is distinct from c.id or d.approved_at is null or d.excluded_at is not null or (j.context ? 'draftRevision' and (j.context->>'draftRevision')::integer<>d.revision))) then return jsonb_build_object('authorized',false,'stop','Schedule or approval changed before submission.'); end if;
  if exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id and approved_at is null and excluded_at is null) then return jsonb_build_object('authorized',false,'stop','Current full schedule is not reviewed.'); end if;
  if c.status='paused' then return jsonb_build_object('authorized',false,'defer',true,'reason','Circle communication is paused.'); end if;
  if c.status<>'finalized' then return jsonb_build_object('authorized',false,'stop','Current full schedule is not finalized.'); end if;
  if j.context->>'kind'='leader' then
   if p.user_id is distinct from j.user_id then return jsonb_build_object('authorized',false,'stop','Creator changed.'); end if;
  else
   select * into m from public.dydd_circle_memberships where id=j.membership_id for share;
   if not found or m.email<>j.email or not exists(select 1 from jsonb_array_elements(p.plan->'participants') v where lower(v->>'email')=j.email) then return jsonb_build_object('authorized',false,'stop','Membership or roster changed.'); end if;
   if j.context->>'kind'='invitation' then
    if m.status<>'invited' or m.expires_at<=now() or m.token_hash is distinct from j.context->>'tokenHash' then return jsonb_build_object('authorized',false,'stop','Invitation changed.'); end if;
   elsif m.status<>'accepted' or m.user_id is distinct from j.user_id or j.category='circle' and not m.reminders then return jsonb_build_object('authorized',false,'stop','Membership or reminder choice changed.'); end if;
  end if;
 end if;
 if j.category in ('learning','growth') then
  select count(*),max(coalesce(accepted_at,send_authorized_at)) into count_week,last_optional from public.dydd_s2_lifecycle_jobs where email=j.email and id<>j.id and category in ('learning','growth') and status in ('submitting','accepted','sandbox_ready','retry','review') and coalesce(accepted_at,send_authorized_at)>now()-interval '7 days';
  if count_week>=3 or last_optional>now()-interval '1 day' then return jsonb_build_object('authorized',false,'defer',true,'reason','Shared recipient cadence is reserved by another message.'); end if;
 end if;
 update public.dydd_s2_lifecycle_jobs set status='submitting',send_authorized_at=now() where id=j.id;
 return jsonb_build_object('authorized',true);
end $function$
;
revoke all on function public.dydd_authorize_lifecycle_send_s2(uuid, uuid) from public,anon,authenticated;
grant execute on function public.dydd_authorize_lifecycle_send_s2(uuid, uuid) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_publish_circle_announcement_s2(announcement_key uuid, actor_user uuid, actor_scope text, expected_revision integer)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare a public.dydd_circle_announcements;c public.dydd_circle_campaigns;p public.journey_circle_plans;n integer;
begin
 select * into a from public.dydd_circle_announcements where id=announcement_key for update;
 select * into c from public.dydd_circle_campaigns where id=a.campaign_id for share;
 select * into p from public.journey_circle_plans where id=a.circle_id for share;
 if not((actor_user is not null and p.user_id=actor_user)or(actor_user is null and actor_scope is not null and p.preview_scope=actor_scope)) then raise exception 'Creator authorization required';end if;
 if a.status='published' then return 0;end if;
 if a.status<>'approved' or a.approved_at is null or a.revision<>expected_revision or c.status<>'finalized' or c.circle_revision<>p.revision or p.status<>'active' or a.expires_at<=now() then raise exception 'Review the current message and finalize the current schedule first';end if;
 update public.dydd_circle_announcements set status='published',published_at=now() where id=a.id;
 insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,user_id,email,circle_id,campaign_id,membership_id,subject,body,scheduled_at,expires_at,context)
 select 'circle-announcement:'||a.id||':'||m.id,'E05','circle',m.user_id,m.email,p.id,c.id,m.id,a.subject,a.body,greatest(now(),a.scheduled_at),a.expires_at,jsonb_build_object('kind','member','announcementId',a.id)
 from public.dydd_circle_memberships m where m.circle_id=p.id and m.status='accepted' and exists(select 1 from jsonb_array_elements(p.plan->'participants') v where lower(v->>'email')=m.email)
 on conflict(event_key) do nothing;
 get diagnostics n=row_count;return n;
end $function$
;
revoke all on function public.dydd_publish_circle_announcement_s2(uuid, uuid, text, integer) from public,anon,authenticated;
grant execute on function public.dydd_publish_circle_announcement_s2(uuid, uuid, text, integer) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_queue_circle_leader_messages_s2(campaign_key uuid, creator_user uuid, creator_email text)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c public.dydd_circle_campaigns; p public.journey_circle_plans; d public.dydd_circle_message_drafts; recipient text; n integer:=0; affected integer;
begin
 select * into c from public.dydd_circle_campaigns where id=campaign_key;
 select * into p from public.journey_circle_plans where id=c.circle_id for share;
 select * into c from public.dydd_circle_campaigns where id=campaign_key for share;
 if p.id is null or c.id is null or p.status<>'active' or p.revision<>c.circle_revision or c.status not in ('finalized','paused') then return 0; end if;
 -- Verified address is supplied by trusted app auth.admin.getUserById, not profile metadata.
 if creator_user is null or p.user_id is distinct from creator_user or creator_email is null or length(trim(creator_email))=0 then return 0; end if;
 recipient:=lower(trim(creator_email));
 for d in select * from public.dydd_circle_message_drafts where campaign_id=c.id and kind='leader' and approved_at is not null and excluded_at is null and expires_at>now() and (scheduled_at>=coalesce(c.finalized_at,now()) or message_key='leader-launch') loop
  insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,user_id,email,circle_id,campaign_id,draft_id,subject,body,scheduled_at,expires_at,context)
  values('circle-leader:'||c.id||':'||d.id,d.template_id,d.category,p.user_id,recipient,p.id,c.id,d.id,d.subject,d.body,greatest(d.scheduled_at,now()),d.expires_at,jsonb_build_object('kind','leader','draftRevision',d.revision))
  on conflict(event_key) do update set subject=excluded.subject,body=excluded.body,scheduled_at=excluded.scheduled_at,expires_at=excluded.expires_at,context=excluded.context,status='queued',error_message=null,claim_token=null,claimed_at=null,attempts=0,first_attempt_at=null
  where dydd_s2_lifecycle_jobs.status in ('cancelled','skipped') and dydd_s2_lifecycle_jobs.provider_id is null and dydd_s2_lifecycle_jobs.send_authorized_at is null;
  get diagnostics affected=row_count; n:=n+affected;
 end loop;
 return n;
end $function$
;
revoke all on function public.dydd_queue_circle_leader_messages_s2(uuid, uuid, text) from public,anon,authenticated;
grant execute on function public.dydd_queue_circle_leader_messages_s2(uuid, uuid, text) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_set_circle_message_excluded_s2(message_id uuid, actor_user uuid, actor_scope text, expected_revision integer, exclude boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare d public.dydd_circle_message_drafts; c public.dydd_circle_campaigns; p public.journey_circle_plans;
begin
 select * into d from public.dydd_circle_message_drafts where id=message_id;
 select * into c from public.dydd_circle_campaigns where id=d.campaign_id;
 select * into p from public.journey_circle_plans where id=c.circle_id for update;
 select * into c from public.dydd_circle_campaigns where id=d.campaign_id for update;
 select * into d from public.dydd_circle_message_drafts where id=message_id for update;
 if d.id is null then raise exception 'Message not found'; end if;
 if not coalesce((actor_user is not null and p.user_id=actor_user) or (actor_user is null and actor_scope is not null and p.preview_scope=actor_scope),false) then raise exception 'Creator authorization required'; end if;
 if p.status<>'active' or c.status not in ('draft','finalized','paused') or p.revision<>c.circle_revision or p.plan is distinct from c.plan_snapshot then raise exception 'Schedule changed; reload the current messages'; end if;
 if expected_revision is null or d.revision<>expected_revision then raise exception 'Message changed in another tab; reload before changing inclusion'; end if;
 if exclude is null then raise exception 'Choose exclude or restore'; end if;
 if exclude=(d.excluded_at is not null) then return to_jsonb(d); end if;
 update public.dydd_circle_message_drafts set excluded_at=case when exclude then now() else null end,revision=revision+1,approved_at=null,approved_by=null,approved_scope=null where id=d.id returning * into d;
 -- A restored message is unapproved: all pending messages wait for explicit re-finalization.
 if not exclude then update public.dydd_circle_campaigns set status='draft' where id=c.id; end if;
 update public.dydd_s2_lifecycle_jobs set status=case when send_authorized_at is not null and status<>'sandbox_ready' then 'review' else 'cancelled' end,
 error_message=case when send_authorized_at is not null and status<>'sandbox_ready' then 'Creator changed message inclusion after an ambiguous attempt; reconcile history, never replay.' else 'Creator changed message inclusion before provider submission.' end,
 claim_token=null,claimed_at=null
 where campaign_id=c.id and (not exclude or draft_id=d.id or d.message_key like 'preparation-%' and draft_id in (select id from public.dydd_circle_message_drafts where campaign_id=c.id and message_key='welcome')) and status in ('queued','retry','processing','sandbox_ready');
 if exclude and d.message_key like 'preparation-%' and c.status in ('finalized','paused') then perform public.dydd_queue_circle_member_messages_s2(c.id,null); end if;
 return to_jsonb(d);
end $function$
;
revoke all on function public.dydd_set_circle_message_excluded_s2(uuid, uuid, text, integer, boolean) from public,anon,authenticated;
grant execute on function public.dydd_set_circle_message_excluded_s2(uuid, uuid, text, integer, boolean) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_set_circle_campaign_paused_s2(campaign_key uuid, actor_user uuid, actor_scope text, pause boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c public.dydd_circle_campaigns; p public.journey_circle_plans; n integer:=0;
begin
 select * into c from public.dydd_circle_campaigns where id=campaign_key;
 select * into p from public.journey_circle_plans where id=c.circle_id for update;
 select * into c from public.dydd_circle_campaigns where id=campaign_key for update;
 if not coalesce((actor_user is not null and p.user_id=actor_user) or (actor_user is null and actor_scope is not null and p.preview_scope=actor_scope),false) then raise exception 'Creator authorization required';end if;
 if pause is null or p.status<>'active' or c.status not in ('finalized','paused') or p.revision<>c.circle_revision or p.plan is distinct from c.plan_snapshot then raise exception 'Finalize the current reviewed schedule before pausing or resuming';end if;
 if not pause and exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id and approved_at is null and excluded_at is null) then raise exception 'Approve or exclude every written message before resuming';end if;
 update public.dydd_circle_campaigns set status=case when pause then 'paused' else 'finalized' end where id=c.id;
 if not pause then n:=public.dydd_queue_circle_member_messages_s2(c.id,null);end if;
 return jsonb_build_object('paused',pause,'queued',n);
end $function$
;
revoke all on function public.dydd_set_circle_campaign_paused_s2(uuid, uuid, text, boolean) from public,anon,authenticated;
grant execute on function public.dydd_set_circle_campaign_paused_s2(uuid, uuid, text, boolean) to service_role;
CREATE OR REPLACE FUNCTION public.dydd_queue_circle_member_messages_s2(campaign_key uuid, membership_key uuid DEFAULT NULL::uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c public.dydd_circle_campaigns; p public.journey_circle_plans; d public.dydd_circle_message_drafts; m public.dydd_circle_memberships; copy text; next_prep text; business_key text; n integer:=0; affected integer; revised boolean;
begin
 select * into c from public.dydd_circle_campaigns where id=campaign_key;
 if not found or c.status not in ('finalized','paused') then return 0; end if;
 select * into p from public.journey_circle_plans where id=c.circle_id for share;
 select * into c from public.dydd_circle_campaigns where id=campaign_key for share;
 if p.id is null or c.id is null or c.status not in ('finalized','paused') or p.status<>'active' or p.revision<>c.circle_revision then return 0; end if;
 select exists(select 1 from public.dydd_circle_message_drafts where campaign_id=c.id and message_key='schedule-change') into revised;
 select case when approved_at is not null and excluded_at is null then body else null end into next_prep from public.dydd_circle_message_drafts where campaign_id=c.id and message_key like 'preparation-%' and expires_at>now() order by meeting_index limit 1;
 -- The welcome owns its Journey CTA; omit only the preparation fragment's exact generated trailing CTA.
 next_prep:=regexp_replace(next_prep,'[[:space:]]{2}Open the Journey: https?://[^[:space:]]+/journey[[:space:]]*$','');
 for m in select * from public.dydd_circle_memberships where circle_id=c.circle_id and status='accepted' and (membership_key is null or id=membership_key) loop
  for d in select * from public.dydd_circle_message_drafts where campaign_id=c.id and kind='member' and approved_at is not null and excluded_at is null and expires_at>now() and (scheduled_at>=now() or message_key in ('welcome','schedule-change')) loop
   if revised and (membership_key is null and d.message_key='welcome' or membership_key is not null and d.message_key='schedule-change') then continue; end if;
   copy:=replace(d.body,'{{next_preparation}}',coalesce(next_prep,'Your leader will confirm preparation for your next meeting.'));
   business_key:=case when d.message_key='welcome' then 'circle-welcome:'||m.id else 'circle:'||c.id||':'||d.id||':'||m.id end;
   insert into public.dydd_s2_lifecycle_jobs(event_key,template_id,category,user_id,email,circle_id,campaign_id,draft_id,membership_id,subject,body,scheduled_at,expires_at,context)
   values(business_key,d.template_id,d.category,m.user_id,m.email,c.circle_id,c.id,d.id,m.id,d.subject,copy,greatest(d.scheduled_at,now()),d.expires_at,jsonb_build_object('kind','member','draftRevision',d.revision))
   on conflict(event_key) do update set campaign_id=excluded.campaign_id,draft_id=excluded.draft_id,subject=excluded.subject,body=excluded.body,scheduled_at=excluded.scheduled_at,expires_at=excluded.expires_at,status='queued',error_message=null,context=excluded.context,claim_token=null,claimed_at=null,attempts=0,first_attempt_at=null
   where dydd_s2_lifecycle_jobs.status in ('cancelled','skipped') and dydd_s2_lifecycle_jobs.provider_id is null and dydd_s2_lifecycle_jobs.send_authorized_at is null;
   get diagnostics affected=row_count;n:=n+affected;
  end loop;
 end loop;
 return n;
end $function$
;
revoke all on function public.dydd_queue_circle_member_messages_s2(uuid, uuid) from public,anon,authenticated;
grant execute on function public.dydd_queue_circle_member_messages_s2(uuid, uuid) to service_role;
create trigger dydd_s2_lifecycle_immutable before update on public.dydd_s2_lifecycle_jobs for each row execute function public.dydd_lifecycle_immutable();
insert into public.dydd_s2_lifecycle_settings(id,activated_at,paused,optional_paused) values(true,now(),false,false);
create table public.dydd_s2_signup_intents(email_hash text primary key check(email_hash ~ '^[a-f0-9]{64}$'),requested_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '7 days');
alter table public.dydd_s2_signup_intents enable row level security;
revoke all on public.dydd_s2_signup_intents from public,anon,authenticated;
grant all on public.dydd_s2_signup_intents to service_role;
create or replace function dydd_private.route_sandbox2_lifecycle_event() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-dydd-app'='sandbox2'
 or (new.kind='account_verified' and (
  exists(select 1 from public.dydd_s2_signup_intents intent join auth.users account on account.id=new.user_id
   where intent.email_hash=encode(extensions.digest(lower(new.email),'sha256'),'hex')
   and account.created_at>=intent.requested_at and account.created_at<=intent.expires_at)
 )) then
  insert into public.dydd_s2_lifecycle_events select new.* on conflict(event_key) do nothing;
  return null;
 end if;
 return new;
end;$$;
revoke all on function dydd_private.route_sandbox2_lifecycle_event() from public,anon,authenticated;
create trigger dydd_route_sandbox2_lifecycle_event before insert on public.dydd_lifecycle_events for each row execute function dydd_private.route_sandbox2_lifecycle_event();
CREATE OR REPLACE FUNCTION public.dydd_circle_revision_changed_s2()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
 if new.plan is distinct from old.plan or new.status is distinct from old.status or new.revision is distinct from old.revision then
  update public.dydd_circle_campaigns set status='superseded' where circle_id=new.id and status<>'superseded';
  update public.dydd_s2_lifecycle_jobs set status=case when send_authorized_at is not null and status<>'sandbox_ready' then 'review' else 'cancelled' end,claim_token=null,claimed_at=null,error_message='Circle schedule or roster changed; re-review required; reconcile any attempted submission.'
   where circle_id=new.id and status in ('queued','retry','sandbox_ready','processing');
 end if;
 return new;
end $function$
;
revoke all on function public.dydd_circle_revision_changed_s2() from public,anon,authenticated;
grant execute on function public.dydd_circle_revision_changed_s2() to service_role;
drop trigger dydd_circle_revision_changed on public.journey_circle_plans;
create trigger dydd_circle_revision_changed after update on public.journey_circle_plans for each row
 when (coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-dydd-app' is distinct from 'sandbox2')
 execute function public.dydd_circle_revision_changed();
-- Unmarked/background source changes invalidate both queues. Marked Sandbox2 changes never touch legacy jobs.
create trigger dydd_s2_circle_revision_changed after update on public.journey_circle_plans for each row execute function public.dydd_circle_revision_changed_s2();
notify pgrst,'reload schema';
commit;
