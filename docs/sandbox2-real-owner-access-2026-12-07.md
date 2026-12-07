# Sandbox2 real-owner access — 2026-12-07

State: local only; no commit/deployment. Parent owns deployment and course UI.

## Verified real identity

Read-only live Supabase Admin lookup verifies exact confirmed Auth identity `willoughby.john@gmail.com`, UUID `bf8d59a6-69f6-4b30-82ad-fa722c3879a4`, created 2026-12-04. Its exact-email participant is linked to that UUID. Current live owned history contains **4** snapshots, one each DesignID, DesignPD, Spiritual Gifts and Fruit 360. This is the actual current database, not the older 175-record claim in repository docs. No history, identity or account association was changed. Existing personal-all-access ledger has no row for this UUID. Do not use `dyddjourney@gmail.com` or the displayed owner-review persona as the target.

## Exact local changes

- `lib/commerce/sandbox2-owner-access.ts` (new): server-only grant requires sandbox environment, exact isolated sandbox DB ref, **Sandbox2 Vercel project ID, or exact Sandbox2 production hostname only when project ID is absent**; exact UUID; live Admin getUserById matching exact confirmed email. No editable user-metadata claims. Unavailable outside Sandbox2, on another UUID/email, or unconfirmed identity. No global admin role.
- `lib/commerce/personal-access.ts`: reuse existing included/lifetime personal-access pipeline with the project-specific owner grant before the existing ledger lookup. This grants included personal tools/assessments (DesignID, DesignPD, Fruitful Life) without purchasing or changing any shared-database entitlement.
- `lib/trails/course-access.ts`: in Sandbox2 runtime only, re-authenticate the ordinary session and accept verified real-owner teaching review before per-course prerequisite checks, for all four assessment-linked courses. Existing Journey uses the included-personal gate. Invalid/absent/other account retains existing gates. No course UI edits.
- `tests/sandbox2-real-owner-access.cjs` (new): positive owner/runtime and negative identity/project/production/anonymous/ordinary-learner boundaries, four course gates.

The existing owner-preview mechanism is token/persona-only and cannot safely grant the real account. The existing personal ledger is **shared with original sandbox**, so writing a lifetime grant there would not be Sandbox2-only. This implementation reuses its access pipeline, not its shared persistence, to preserve the requested project boundary.

## Evidence and limits

- Read-only live identity call through the actual new helper: PASS, confirmed exact identity accepted with Sandbox2 system environment supplied by test, 4 owned report types verified, zero writes.
- New deterministic boundary suite: PASS (no network/writes/submissions).
- `npm run typecheck`: PASS.
- `tests/designid-owner-preview-access.cjs`: legacy assertion expects `/trailheads` but current Spiritual Gifts denial redirects `/field-kit#collection-spiritual-gifts`; old test remains failing on navigation expectation. The new suite verifies actual denial without assuming that stale destination. Session re-authentication is limited to Sandbox2 runtime.
- `tests/public-assessment-preview-access.cjs`: PASS.
- `git diff --check`: PASS.
- `tests/personal-membership-access.cjs`: unrelated existing loader failure resolving `assessment-timing-status.module.css`; it imports app components outside Next. Not claimed passing.

Not yet deployed or verified in a hosted real-account browser. Vercel documents `VERCEL_PROJECT_ID` and `VERCEL_PROJECT_PRODUCTION_URL` system environment variables; one must be present for the grant. For local QA set `VERCEL_PROJECT_ID=prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` on the local server explicitly; no permissive localhost fallback. Parent should verify real signed-in hosted navigation after deployment. No session/token was issued here.

Retake timing, server submission validation, artifact privacy/ownership, lesson completion sequence, saved results and report/email side effects remain unchanged. All-assessment commercial access is not a waiver of assessment cooldowns or permission to create submissions. No assessment/report/email was submitted/generated/sent. No production read or write, shared DB write, Vercel change, account move, pricing change, course UI edit, commit or deployment occurred.

Parent integration: added verified-owner `reviewAllLessons` to normal authenticated course-progress GET, preserving the exact saved completed array/awards. All real owner lessons can be inspected without fabricating checklist completion; sequential completion POST validation remains unchanged. Added conflicting-project-ID + spoofed-host fallback denial. Final hosted test results are in HANDOFF.md.
