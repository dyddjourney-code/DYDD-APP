# Sandbox2 owner Camp Circle workspace

## Why ordinary Leadership access failed

The old saved planner and the newer Circle Operations do not use the same identity plane. Sandbox1's old plans are `preview_scope=new` (not the email account's user ID); valid teaching-review credentials could save/read those plans, while Operations deliberately requires verified account authentication. Sandbox2 also strips review parameters from page navigation. Independently, the established confirmed Sandbox2 owner has a project-local Personal/course teaching grant, but the shared sandbox SQL billing functions do not recognize that runtime grant: actual read-only diagnostic returned `unpaid`, `personalActive:false`, `canCreate:false`, `canEnroll:false`, `canOperate:false`. The teaching email is not a global Circle administrator. Setting a UI flag or buying only one add-on would not correctly repair all these gates.

Sandbox1 and Sandbox2 share a database. Ordinary paid/Leadership entitlement rows or broad admin-email changes would also change Sandbox1 behavior; no such grant was made.

## Scoped repair

- The exact already-established owner identity is still checked by `hasSandbox2OwnerAccess`: sandbox environment/ref, exact Sandbox2 project, exact owner UUID/email, confirmed email, and a genuine provider-verified account session. No preview key/cookie is translated into account or owner authority.
- My Circles automatically opens this owner's private no-charge workspace on Sandbox2. `?account=1` preserves the original ordinary-account Circle view. The owner approvals link uses the same isolated authority; it does not list/approve shared real requests.
- Existing native four-stage planner, schedule, leader calendar/preparation, all eight full Field Guide sessions, held invitations/roster validation/revocation, explicit consent/callouts, scoped Cohort approvals and own account allowances are connected to `/api/circles/owner-workspace`.
- Private persistence is a server-only object in the existing **private** `assessment-report-pdfs` bucket, under `sandbox2-circle-owner/<verified-owner-uuid>/workspace.json`. No real/old Circle is reassigned or edited. A separate Earlier saved teaching Circles disclosure reads only the established John owner/new preview scopes; an explicit Open owner copy action copies only the saved plan into a new isolated ID, never memberships, invitations, consents, messages or billing. This namespace starts empty and persists this owner's new walkthrough plans across reload/devices.
- All mutations acquire an exclusive create-only storage lease. Revision checks reject lost updates and matching save retries are idempotent. Crashed locks fail closed and must be investigated by the operator; never automatically steal an old lock while an original writer could resume.
- Server capacity/creation/invitation/report budgets are independent of UI controls; PDF capacity is reserved before Chromium starts. Stored plans, not untrusted request HTML/plan replacements, drive exports. Chromium blocks external requests.
- Account allowances and requests are restricted to this same isolated workspace; ceiling 200 teaching seats/Circles, bounded storage and budgets. Cohorts collect topic counts, not written submissions. Archived Circles reject new activity until restored; sharing withdrawal/revocation remain possible.
- Owner workspace never performs the normal course-progress GET because that route may synchronize real learner awards. It does not call shared Circle RPCs, mutate billing rows, schedule lifecycle jobs, or send mail.

## Deliberate limits (not a secondary public beta)

Held owner-workspace invitations are real persisted rehearsal records, **not redeemable invitations**. No fake accepted member, assessment, partner, or transfer is generated. Real multi-account acceptance, facilitator promotion, Couples shared results/planning, leadership transfer, communication approval/delivery and billing remain the existing ordinary-account flows and separate future beta gates. Those controls are not falsely presented as working live here. Teaching PDFs/slides not supplied are not manufactured. Ordinary accounts retain the original access/paid rules. Production, beta, Sandbox1 and their deployments/configuration are untouched.

## Verification and operation

Run `tests/sandbox2-owner-circle-runtime.cjs`, `tests/sandbox2-owner-circle-workspace.cjs`, `tests/sandbox2-owner-circle-api.cjs`; existing Circle Operations/HTTP, sharing and Field Guide gating regressions remain relevant. `scripts/verify-sandbox2-owner-circles.mjs` uses the protected existing genuine owner QA session, creates only named isolated teaching fixtures, and denies browser mutations outside the new endpoint and real learner synchronization GETs. It tests native desktop/phone setup, saved reopen, all eight guide sessions, held invitation/revoke, scoped owner approval, actual PDF and unauthorized boundaries. Always remove only positively identified task fixtures; never reset a workspace containing any unrecognized real plan.

Actual release URLs, exact SHA/deployment, screenshots, preservation hashes and honest sign-in/device limits: workspace `outputs/sandbox2-full-circles-20261214/HANDOFF.md`.
