# Gathering Guide v1 backend contract

Endpoint: `/api/gathering-guide` GET and POST. Verified free accounts accepted; no purchase/entitlement gate. GET returns `GatheringState` in `lib/gathering/types.ts`; POST returns same plus `result`. POST requires same-origin Origin and JSON; GET rejects cross-site origins/fetch metadata. Errors `{error}` with 400/401/403/404/409/413/503.

POST actions (all group actions supply `groupId`; all mutation actions except create/accept require current `revision`, returned in group):

- `create_group`: `name,description?,location?,schedule` (frequency weekly/fortnightly/monthly, startDate YYYY-MM-DD, time HH:mm, IANA timezone, durationMinutes).
- `update_group`: `name,description,location,schedule,templates`.
- `invite_member`: `email,name,role?` (member/co-leader). Returns `result.inviteUrl`, `result.token`, `result.memberId`. Copy link; tokens are never included in GET. Invite is 14-day, single-account, exact verified email-bound.
- `accept_invite`: `token` only; accepts token in this free verified account, with no Circle payment.
- `remove_member` / `set_role`: `memberId`, plus `role` for latter (owner only).
- `save_meeting`: `meeting:{id?,date,startsAt?,endsAt?,skipped?,location?,notes?,studyId?}`. date is the recurrence key; optional timestamps override; skip retains record. Generated next 12 plus recent 6 past occurrences returned in meetings (IDs `date:YYYY-MM-DD`).
- `save_study`: `study:{id?,title,reference?,notes?,completed?}`.
- `rsvp`: `meetingId,response` yes/no/maybe (self only).
- `attendance`: `meetingId,memberId,present` (leaders).
- `offer_responsibility`: `meetingId,memberId,title` (leaders); `respond_responsibility`: `responsibilityId,accept` (assignee only).
- `add_prayer`: `text,visibility` group/leaders; `comment_prayer`: `prayerId,text`; `answer_prayer`: `prayerId,answered` (leaders only). Leader-only prayers/comments invisible to regular members, including their author after posting; creation can be confirmed by result ID.
- `save_childcare`: `enabled,notes` leaders only; coordination notes omitted completely from regular-member views.
- `save_care_need`: `needed,notes` self only; server derives member identity, never accepts another member ID. Returns own `myCareNeed`; complete `careNeeds` list is leader-only. No children profiles.
- `set_reminders`: `enabled` self only.
- `preview_messages` / `send_messages`: `kind` invite/reminder, `memberIds` explicit selection, `requestId` UUID for send, `meetingId` for reminder, or `token` for invite. Invite sends select a single invited member whose current token matches the supplied token. Templates support `{{name}} {{group}} {{url}} {{when}}`. Invite URLs/tokens from invite creation must be copied immediately; rotating an invitation via invite_member revokes its previous token. Explicit invite sends render the editable invitation template with the supplied current token. Reminders use explicit sends, exact-address sandbox allowlist and suppression-aware existing transport; no scheduler is installed or automatic send claimed.

Storage: private existing bucket, `sandbox2-gathering-guide-v1/workspace.json` and exclusive `workspace.lock`; exact Sandbox2 project runtime guard. No original/production writes, migrations, Circle mutations, or billing. Existing Circle membership was inspected: it has paid-entitlement acceptance and Circle-specific lifecycle constraints, therefore cannot be reused for free Gathering membership. Same verified-account identity + private community concepts reused, separate namespace prevents Circle data changes.

All records are server-authorized; invited accounts see no group until accepted. Accepted members see only their own email; leaders see roster contacts. Owner is immutable and cannot be removed/demoted. Co-leaders manage meeting/study/attendance but cannot promote peers/remove owner. Every save uses optimistic revision plus exclusive Storage lock; lock is never stolen on timeout. Crash recovery requires operator inspection and manual lock removal after confirming no writer remains. Corrupt saved data fails closed without overwrite.

## Verification (2026-12-19)

- `node scripts/test-gathering-guide.mjs`: PASS. Synthetic in-memory authorization/account isolation, exact-email token acceptance, owner immutability, leader-only prayer/comment/childcare, RSVP, accepted responsibilities, stale revision, allowlist blocking, explicit invite fake-transport durable checkpoint and retry idempotency, removal/revocation, weekly DST, fortnightly, month-end clamping, skip and calendar.
- `node scripts/verify-gathering-storage.cjs`: PASS. Real Sandbox2 verified Auth users, private Storage round trip, wrong-target runtime guard, CSRF/missing Origin, cross-account denial, exact invite acceptance without billing, hashed-at-rest invitation token, five concurrent writers (serialized success or 409), direct Storage denial for anon AND authenticated users. All three synthetic accounts and unique QA workspace/lock cleaned in finally. Zero real email sends or provider calls.
- Full typecheck initially reported only the concurrently authored frontend component/page; backend files had no diagnostics. Re-run full typecheck once frontend writing completes.

Calendar export helper: `gatheringCalendar(name, meetings, groupId?)` from `lib/gathering/schedule.ts`; returns folded RFC5545-compatible CRLF text with normalized/escaped text, group-namespaced UIDs and skipped meetings omitted. `scheduleMeetings` uses wall-clock timezone recurrence, monthly day clamping, earliest fall-back instant, and spring-gap forward shift. Stored overrides retain their recurrence date and ID for stable RSVP/attendance links.
