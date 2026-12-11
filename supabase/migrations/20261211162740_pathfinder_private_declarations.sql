-- Additive, isolated Pathfinder storage. No changes to learner/reflection tables.
begin;
create table public.pathfinder_declarations (
 id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade,
 document jsonb not null check(jsonb_typeof(document)='object'), revision integer not null check(revision>0),
 archived_at timestamptz, updated_at timestamptz not null default now()
);
create index pathfinder_declarations_owner on public.pathfinder_declarations(user_id,updated_at desc);
create table public.pathfinder_versions (
 declaration_id uuid not null references public.pathfinder_declarations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 revision integer not null, document jsonb not null, archived_at timestamptz,
 mutation_id uuid not null, request jsonb not null, created_at timestamptz not null default now(),
 primary key(declaration_id,revision), unique(user_id,mutation_id)
);
create index pathfinder_versions_owner on public.pathfinder_versions(user_id,declaration_id,revision desc);
alter table public.pathfinder_declarations enable row level security;
alter table public.pathfinder_versions enable row level security;
create policy pathfinder_owner_read on public.pathfinder_declarations for select to authenticated using ((select auth.uid())=user_id);
create policy pathfinder_version_owner_read on public.pathfinder_versions for select to authenticated using ((select auth.uid())=user_id);
revoke all on public.pathfinder_declarations, public.pathfinder_versions from public,anon,authenticated;
grant select on public.pathfinder_declarations, public.pathfinder_versions to authenticated;
-- Writes only through this atomic RPC: direct UPDATE/INSERT grants would allow
-- bypassing optimistic locks and mutating history. Explicit ownership is mandatory
-- because SECURITY DEFINER intentionally bypasses table write permissions/RLS.
create function public.pathfinder_save(p_id uuid,p_expected_revision integer,p_mutation_id uuid,p_document jsonb,p_archived boolean default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid := auth.uid(); current_row public.pathfinder_declarations; prior public.pathfinder_versions;
 payload jsonb := jsonb_build_object('id',p_id,'expectedRevision',p_expected_revision,'document',p_document,'archived',p_archived);
 stamp timestamptz := clock_timestamp();
begin
 if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_id is null or p_mutation_id is null or p_expected_revision is null or p_expected_revision<0 or p_document is null or jsonb_typeof(p_document)<>'object' or octet_length(p_document::text)>262144 then raise exception 'Invalid declaration' using errcode='22023'; end if;
 -- Serialize all writes per owner, including concurrent new IDs and mutation retries.
 perform pg_advisory_xact_lock(hashtextextended(actor::text,7913));
 select * into prior from public.pathfinder_versions where user_id=actor and mutation_id=p_mutation_id;
 if found then
  if prior.request<>payload then return jsonb_build_object('conflict',true,'error','Mutation ID already used','declaration',null); end if;
  return jsonb_build_object('declaration',jsonb_build_object('id',prior.declaration_id,'document',prior.document,'revision',prior.revision,'archived_at',prior.archived_at,'updated_at',prior.created_at));
 end if;
 select * into current_row from public.pathfinder_declarations where id=p_id and user_id=actor for update;
 if not found then
  if p_expected_revision<>0 or exists(select 1 from public.pathfinder_declarations where id=p_id) then return jsonb_build_object('conflict',true,'error','Revision conflict','declaration',null); end if;
  insert into public.pathfinder_declarations(id,user_id,document,revision,archived_at,updated_at)
  values(p_id,actor,p_document,1,case when p_archived then stamp else null end,stamp) returning * into current_row;
 else
  if current_row.revision<>p_expected_revision then return jsonb_build_object('conflict',true,'error','Revision conflict','declaration',to_jsonb(current_row)-'user_id'); end if;
  update public.pathfinder_declarations set document=p_document,revision=revision+1,updated_at=stamp,
   archived_at=case when p_archived is null then archived_at when p_archived then coalesce(archived_at,stamp) else null end
   where id=p_id and user_id=actor returning * into current_row;
 end if;
 insert into public.pathfinder_versions(declaration_id,user_id,revision,document,archived_at,mutation_id,request,created_at)
 values(p_id,actor,current_row.revision,current_row.document,current_row.archived_at,p_mutation_id,payload,stamp);
 return jsonb_build_object('declaration',to_jsonb(current_row)-'user_id');
end $$;
revoke all on function public.pathfinder_save(uuid,integer,uuid,jsonb,boolean) from public,anon;
grant execute on function public.pathfinder_save(uuid,integer,uuid,jsonb,boolean) to authenticated;
commit;
