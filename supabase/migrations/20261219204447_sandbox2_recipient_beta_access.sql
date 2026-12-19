-- Additive Sandbox2-only invitations. No shared lifetime/payment tables changed.
begin;
create table public.dydd_s2_beta_invitations (
 id uuid primary key default gen_random_uuid(),
 environment text not null default 'sandbox2' check(environment='sandbox2'),
 recipient_email text not null check(recipient_email=lower(btrim(recipient_email)) and length(recipient_email) between 3 and 254),
 recipient_name text not null check(length(recipient_name) between 1 and 120),
 created_at timestamptz not null default now(),
 redeemed_at timestamptz,
 redeemed_by uuid references auth.users(id) on delete cascade,
 revoked_at timestamptz,
 invitation_sent_at timestamptz,
 check ((redeemed_at is null) = (redeemed_by is null))
);
create unique index dydd_s2_beta_active_recipient on public.dydd_s2_beta_invitations(recipient_email) where revoked_at is null;
alter table public.dydd_s2_beta_invitations enable row level security;
revoke all on public.dydd_s2_beta_invitations from public,anon,authenticated;
grant select,insert,update,delete on public.dydd_s2_beta_invitations to service_role;
comment on table public.dydd_s2_beta_invitations is 'Private Sandbox2 complimentary beta only; applications must pin project before consulting. Never a production or Sandbox1 lifetime grant.';
commit;
