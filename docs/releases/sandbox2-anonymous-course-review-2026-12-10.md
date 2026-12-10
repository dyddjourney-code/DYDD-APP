# Sandbox2 no-login course review

Release scope: canonical `https://dydd-online-school-sandbox-2.vercel.app` only. The original sandbox, public school and private owner-console deployments are protected.

## Policy

- Require exact Sandbox2 Vercel project ID, sandbox environment, expected sandbox database reference AND canonical request host. Local optimized verification requires the same project identity and localhost outside Vercel. Other projects, unknown/missing identity, other hosts and authentication errors fail closed.
- Only the five native course destinations and legacy canonical Journey redirect pass anonymous middleware. No authentication cookie, persona, entitlement, completed assessment, progress or award is fabricated.
- Authenticated users retain the existing page guards, reports, progress/reflection APIs and save/retry behavior; this feature is anonymous only.
- Anonymous course pages use empty report context. Old owner-preview query credentials do not load private review reports.
- Course navigator review opens all teaching without marking completion. Reflection drafts exist only in component memory. No round/position/answer/progress requests or account writes. Existing browser learner bookmarks are neither read nor changed.
- Defense in depth: anonymous progress/reflection GETs return empty non-learner projections before legacy synchronization; POSTs reject with 401 before preview dispatch or database access. All other account, assessment, billing, artifact and write guards remain unchanged.
- Native course book, original 138 authored lessons, illustrations, audio, scene maps and walkthrough corrections remain intact.

## Verification

- Optimized webpack build and separate TypeScript check.
- `scripts/verify-anonymous-course-review-policy.mjs`: 31 real-policy checks for exact deployment/host/path, missing/wrong configuration, authenticated user and auth errors; no database/network.
- `scripts/verify-anonymous-course-review.mjs`: empty-browser real Trails-book entry, all five native courses at desktop/phone, Next/Previous/reload, final-lesson deep links, unchanged seeded learner bookmarks, no identity cookies or automatic course/mutation requests; real same-origin API empty reads and POST denial; private profile/workbook/assessment denial.
- `scripts/verify-anonymous-course-review-authenticated.mjs`: existing approved authenticated cookie opens all five server-gated courses without the anonymous branch. Legacy write-capable course API transports are intercepted; this is not live saving certification.
- Fresh protected-project/complete-alias/domain snapshot before release; exact canonical alias → deployment → Git SHA and equality after release. Evidence and final handoff: `/home/openclaw/.openclaw/workspace/outputs/sandbox2-anonymous-course-review-20261209/`.

This review is deliberately non-personalized and non-persistent. Real saved work still requires the ordinary authenticated school experience. Chromium phone checks are touch emulation, not physical Safari certification.
