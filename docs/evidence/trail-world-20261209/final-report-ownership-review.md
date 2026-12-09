# Final report ownership review — 2026-12-09

**Result: PASS for the bounded source review; no blocking ownership/authentication defect found.**

## Reviewed scope

- `lib/trails/saved-reports.ts`
- `app/courses/report/[trail]/page.tsx`
- `app/courses/arrival/[trail]/page.tsx`
- Supporting completion/ownership logic in `lib/trails/course-eligibility.ts`, `lib/passport/evidence.ts`, email normalization, report-storage signing, and scene host guards.
- Existing snapshot-view GET branch inspected only to confirm the new fallback does not invoke provider recovery.
- Contracts checked against `docs/trail-world-authorized-brief-2026-12-09.md`.

## Concrete checks

1. Both new routes reject an invalid scene host before privileged report reads and obtain the user via server `auth.getUser()`. Both require `email_confirmed_at`; missing or unconfirmed users redirect to login. No owner/demo/query-key bypass is introduced.
2. The deployed host gate requires environment `sandbox`, rejects a supplied non-Sandbox2 project ID, and accepts only `dydd-online-school-sandbox-2.vercel.app`. Existing non-Vercel localhost/127.0.0.1 allowance is explicitly retained for local review; this is not a second deployed host authorization.
3. Privileged participant selection uses direct `user_id` ownership OR an unclaimed participant with the exact trimmed/lowercased email. It does not use Gmail alias/dot canonicalization or a bare email session predicate.
4. Snapshot selection requires the current user ID OR a selected participant with null snapshot `user_id`. Session selection similarly requires current `created_by_user_id` OR a selected participant with null `created_by_user_id`. Thus the participant route cannot override a row explicitly owned by somebody else.
5. Session-only Fruitful fallback first requires genuine session completion and then a PDF artifact whose status is `ready`. Full-360 sessions retain positive configured observer-goal/count and self-completion checks; SELF_ONLY requires explicit mode and zero goal/count. Pending artifacts and incomplete sessions do not supply report URLs.
6. Archived session PDFs must have exactly `fruit_360/${session.report_snapshot_id ?? session.id}/report.pdf`; snapshot PDFs require exactly `${report.assessment_type}/${report.id}/report.pdf`. The shared signer additionally enforces private bucket `assessment-report-pdfs` and creates a five-minute URL. Foreign archive paths are not signed.
7. The alternative session artifact URL must already be persisted on that ready artifact and start with `https://`. This is a saved external redirect, not a provider fetch/refresh. There is no new query-driven external URL or report ID input.
8. New readers only select and sign; they do not claim participants, insert/update records, archive/upload PDFs, call providers, send email, or generate scores. Missing report state remains explicit. Existing snapshot fallback includes `view=snapshot`; its GET returns saved summary HTML before `pdfResponse` provider refresh/archive logic. Subsequent explicit legacy full-download behavior is outside this new observational reader.
9. Arrival retains DesignPD course-access checking; report display does not itself grant teaching access. Completion/selection is based on persisted evidence, not scene progress or fabricated preview results.

## Verification

Executed locally with the repository isolated/mock loader, with no network/database/browser operations:

- `node tests/trail-world-observational-reports.cjs` — PASS.
- `node tests/trail-world-classroom.cjs` — PASS.

## Limits / non-blocking observations

- Tests assert query predicates against mocks; they do not execute PostgREST filtering, RLS, live storage signing, or deployed host/header behavior. Unconfirmed-email rejection was verified in source, not exercised by the classroom test.
- Stored HTTPS artifact URLs are not restricted to a provider hostname and are not fetched or PDF-validated by this reader. Their provenance relies on existing artifact write controls; this review does not certify those writers or the continued availability/content of a saved external URL.
- Exact linked snapshot IDs on owned sessions are treated as trusted persisted relationships; this review does not validate historical database integrity.
- No full native/browser acceptance was run here; parent owns that run. No claim of deployed acceptance is made.
- Supabase security guidance was read for privileged-boundary review; no documentation/network probes or database verification were performed because this assignment is explicitly isolated/read-only.

Only this evidence document was written. No product edits, commits, deployment, or database/network mutation were performed.
