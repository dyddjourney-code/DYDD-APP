# Gathering Guide — independent bounded review

Reviewed 2026-12-19. Scope: pure backend authorization/state/schedule helpers, API/server boundary inspection, current emerging UI helpers. **Local only; no commit, deploy, real send, external writes, schema change, or scheduler.** Backend/UI siblings were still implementing; findings describe the source at this review, not a final release claim.

## Reproduction

`node tests/gathering-guide-independent.cjs`

Uses the required `scripts/fruitlife-test-load.cjs`; isolated in-memory workspaces and synthetic identities. UI pure helper functions are transpiled from the actual component into a VM without rendering, browser access or network. Fourteen independent assertions: **8 pass, 6 fail** on reviewed snapshot. Failure exit is intentional while actual regressions remain. Source fixes should be followed by a fresh run; do not weaken regression expectations merely to green the suite.

## Actual findings and exact severity

1. **P1 / High functional: generated invitation links cannot be accepted through the page.** `lib/gathering/core.ts` `invite_member` returns `?token=…`, whereas `app/outfitter/gathering-guide/page.tsx:6` accepts only `invite` and passes `params.invite`. Direct backend acceptance succeeds, but the copy/share UI—the sole supported invitation delivery path—never exposes Accept for a newly generated link. Fix: standardize on `?invite=` (or deliberately accept both keys), preserve that key through login return. Test: invitation URL/page-contract check fails.

2. **P2 / Medium functional: a meeting moved to a future date disappears after its original recurrence date.** `lib/gathering/schedule.ts:11`–12 filters by `date` recurrence key, not actual `startsAt`/`endsAt`. A Jan 4 meeting moved to Jan 6 is absent when loading from Jan 5, even though it has not happened. The edit itself correctly leaves the recurring rhythm and Jan 11 neighbor unchanged. Fix: preserve all still-upcoming overrides by actual instant; do not regenerate a second event for their recurrence keys; separate recurrence identity from visibility window. Test: future moved override check fails.

3. **P2 / Medium functional: finish estimate reports recurrence key rather than actual moved date.** `components/gathering-guide.tsx:41`–55 counts recurrence keys and formats `date`; one remaining study on Jan 4 moved to Jan 6 is reported as Jan 4. Fix: estimate against a single timezone-aware occurrence/override stream ordered by actual instant and format the consuming meeting in the group zone. Test fails.

4. **P2 / Medium functional: finish estimate consumes gatherings explicitly assigned to completed studies.** Same estimate helper ignores `studyId`; one completed study assigned Jan 4 plus one unfinished unassigned study reports Jan 4 instead of Jan 11. It also needs a defined rule for repeated assignment of the same unfinished study: one study should not be consumed twice. Fix: track unique unfinished study IDs and assign only eligible studies to non-skipped occurrences; alternatively state an explicit approximate one-session-per-study assumption and do not imply assigned-study accuracy. Current estimate behavior is not consistent with the visible per-gathering study selector. Test for completed assignment fails.

5. **P3 / Low latent: unused backend ICS helper permits bare-CR content injection and emits cross-group colliding UIDs.** `lib/gathering/schedule.ts:14`–15 does not remove `\r` and uses only `date:YYYY-MM-DD` for UID. Two groups on the same date get identical UID. No app/component caller of this exported helper was found; **the currently delivered UI calendar function does namespace by group ID and strips CR**, and its regression passes. Thus this is not a claim of exploitable delivered-calendar injection. Fix: remove the unused duplicate or add group ID, CR normalization, UTC normalization and RFC folding; consolidate one helper. Two backend-helper tests fail.

## Additional requirement gaps / non-test observations

- **P2 / Medium requirement gap if members must report childcare need/ability:** current `save_childcare` is leader-only; the entire childcare section and payload are hidden from ordinary members. Leader-only note privacy correctly holds, but there is no self-only member need/ability record or form. If the requested feature includes member childcare ability, introduce self-scoped need/ability separately from leader coordination notes; do not reveal notes to solve it. Current docs explicitly describe the narrower implementation, so this is a scope mismatch, not a bypass of its documented authorization.
- **P2 / Medium scheduling edge:** the default recurrence cutoff is UTC calendar date rather than group-local date. In a negative-offset zone after UTC midnight, an upcoming meeting later on the current local date can be omitted. Default cutoff should derive from group-local date, with actual instant filtering for past/future visibility. This was found by source inspection, not included in the 14 run assertions.
- Standard NY spring-gap/fall-ambiguity and month-end clamping assertions pass. Do not infer all IANA transitions are verified: the ambiguity candidate search uses only ±1 hour, so zones with non-hour transitions merit explicit coverage if supported.
- GET strips raw tokens and token hashes even for leaders. Invitation token is returned only at explicit creation; it is email-bound and rotated on reinvite. Wrong-account acceptance, exact expiry, revocation and old-token invalidation all passed. Query-token persistence/referrer behavior needs browser verification by parent; no proven token exfiltration is claimed.

## Verified protections / accepted v1 constraints

- Outsiders and account-ID/email mismatch receive no group view; unauthorized mutation fails 404.
- Member cannot save study or leader-only records; co-leader cannot change roles/remove owner; owner cannot be demoted. Co-leader study edit works.
- Regular member never sees leader-only prayer or comments (including their own posted private prayer), childcare notes, or another member’s email; attempts to comment on a private prayer fail 404. Co-leader can see it.
- Saved meeting override does not rewrite rhythm or neighboring occurrence.
- Exact sandbox-address allowlist denial happens before the transport stub is called; **no actual transport was invoked**.
- Exact-owner/exact-address sandbox transport restriction, explicit-only reminders, copy-link invitations, and absence of background scheduler are reasonable scoped v1 limitations—not vulnerabilities or promises of automatic delivery.
- API inspection: verified/nonanonymous actor, same-origin POST, JSON and bounded streaming body, no-store private responses. Storage inspection: namespace/runtime guard, exclusive no-upsert lock, optimistic revision, no stale-lock theft. These are inspected implementation safeguards, not hosted/storage-concurrency proof.
- Parent owns real server/hosted E2E, production/cross-project storage guard verification, concurrent storage and browser leakage checks.

## Owned deliverables

Only `tests/gathering-guide-independent.cjs` and this review were authored by this reviewer. No backend/UI modifications, commits or deployment.

## Integration resolution

Root integration corrected all six reviewed regressions. The independent suite now passes **19/19** (14 original plus five new integration regressions) without removing behavioral assertions. The page-query assertion was generalized to recognize the deliberate canonical `invite` plus legacy `token` aliases; its generated-link acceptance assertion remains. UI-helper VM supplies the actual shared schedule dependency after the duplicated estimator was consolidated.

Additional root fixes: group-local recurrence cutoff; future moved overrides survive; recent six past occurrences remain available for attendance; study editing preserves authored order; skipped/completed/repeated assignments do not consume extra remaining studies; non-hour DST transition candidates; self-scoped member childcare requests visible only to self and leaders; consumed invite removed from URL and no-referrer metadata; owner-only roster removal controls. Existing leader childcare notes remain hidden from members.

The read-only Circle/schema/bucket and protected-project preservation snapshots plus real HTTP/native-browser evidence are in `outputs/gathering-guide-20261219/`. This resolution does not claim real provider email delivery.
