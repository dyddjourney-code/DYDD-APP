-- Defensive shared-sandbox-only ownership fix (atemrshtshxoqnuevvqu).
-- Matches existing application authorization. No row, grant, Auth config or
-- production DB changes. Preserve legitimate Sandbox1/Sandbox2 access exactly.
begin;
do $$ begin
 if exists(select 1 from public.assessment_snapshots s join public.assessment_participants p on p.id=s.participant_id where s.user_id is not null and p.user_id is not null and s.user_id<>p.user_id) then
  raise exception 'Review conflicting explicit ownership before policy repair';
 end if;
end $$;
alter policy "students read linked assessments" on public.assessment_snapshots
using (((select auth.uid())=user_id) or
 (user_id is null and exists(select 1 from public.assessment_participants p
 where p.id=assessment_snapshots.participant_id and p.user_id=(select auth.uid()))));
commit;
