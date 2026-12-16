# Sandbox2 assessment and Circle lifecycle parity audit

Scope: local source changes only. No database writes, migrations applied, deployment,
provider calls, mail, configuration changes, or historical backfill.

## Actual writers and durable coverage

- DesignID action persists PDF metadata before B01; new delivery context carries
  snapshotId, userId and assessmentType alongside the existing report URL.
- DesignPD service closes its reserved generation and persists PDF metadata before
  B01; now supplies the exact saved snapshot and owner to delivery eligibility.
  Its sandbox preview deliberately remains non-PDF-ready (no paid generation).
- Spiritual Gifts saves snapshot and token-locator session before B01; now passes
  snapshotId, sessionId, userId and assessmentType in both attachment and link-only
  paths. Approved copy and existing attachment fallback delivery keys are unchanged.
- FruitLife B02 observer invitations and B03 five-day reminders already use durable
  application mail with session/link context. B01 final report uses a PDF artifact
  written before delivery. Participant self-status mail remains deliberately off.
- Snapshot genuine PDF-ready transitions emit report_ready via SQL; FruitLife
  ready transitions emit their own event. These feed B05 three-day use-results
  follow-up, not duplicate B01. No reads/imports are turned into new events.
- Circle forming is a saved plan/roster, NOT invitation or accepted membership.
  Approved finalized messages remain the gate: no speculative forming campaign.
- Circle operations invitation transactions create held invitation outbox rows;
  SQL captures circle_invited. The held bridge resolves the current revision,
  approved D01/D02, current roster, unexpired pending membership and token. One
  reminder is due four days after invitation; missed reminder times are not replayed.
- Acceptance SQL emits circle_accepted. Campaign finalization emits
  circle_finalized. Existing worker materializes memberships and creator messages;
  durable event retry covers post-commit immediate-materialization failures.
- Actual published schedule revisions produce preparation plus day-before
  reminders, using approved drafts, pauses, exclusions and transactional fences.

## Required shared-core work (parent-owned)

The audited worker's application branch handles FruitLife and account-service
contexts but does not validate assessment_report or spiritual_report before its
unconditional return. Consume the newly supplied IDs, and fail closed for legacy
jobs without an attributable report identity (or resolve the original report URL
safely). Recheck snapshot owner/participant email, assessment type, PDF readiness,
and Spiritual Gifts session/result_snapshot_id linkage at send time. The SQL
submission fence must enforce equivalent checks, not merely TS preflight.

Also ensure application intents respect activation/source creation cutoffs and
sandbox2 base URLs without manufacturing historical events. Existing event worker
already rejects events older than activated_at; held outbox context preserves
sourceCreatedAt for the core cutoff check. Core lifecycle files were not edited.

## Verification

Passed memory-only checks: designid-email-access.cjs,
spiritual-gifts-email-lifecycle.cjs, circle-held-email-unit.cjs,
circle-message-actions.cjs, lifecycle-templates.cjs,
circle-message-exclusions.cjs; TypeScript noEmit; git diff --check.

Pre-existing fixture failures observed, not modified: designpd-report-state.cjs
uses an account without email_confirmed_at, rejected by current verified-account
policy; circle-schedule.cjs pins curriculum length to 71, current source has 72.
No hosted or database integration claims are made by these local checks.
