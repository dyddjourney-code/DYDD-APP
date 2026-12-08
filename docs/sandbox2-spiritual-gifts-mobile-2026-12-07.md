# Sandbox2 Spiritual Gifts — portrait and assessment prerequisites

Scope: Sandbox2 project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` only. Deploy with `scripts/deploy-sandbox2.mjs`; production, original sandbox and owner deployment remain protected.

## Learning contract

- A signed-in new learner can read the original Welcome lesson at the Ranger Station. Later stops require a genuinely completed, exact-owned saved Spiritual Gifts assessment, then ordinary saved sequential lesson completion.
- Owner review opens teaching, never creates an assessment result or lesson completion, and no longer overrides this assessment prerequisite. Query strings, saved position, local cache, completed introduction, historical course completion and review tokens cannot stand in for a result.
- `lib/spiritual-gifts/course-state.ts` is read-only: direct `user_id` snapshots or unclaimed exact-email participant snapshots only; no email aliases, participant claim, source-data mutation, purchase or synthetic completion. Completed-result evidence uses the existing shared evidence contract, independently of PDF delivery success. Existing drafts are ignored in favor of the newest real completed result.
- Course page redirects a requested later lesson back to introduction without a completed result, and strips later teaching/reflection/audio from the server response (stable IDs/titles remain for the locked trail). Checking a newly completed result reloads the server-authorized full curriculum. Navigator/menu/stop actions and server completion POST enforce the same prerequisite. GET uses `readPassportState` for Sandbox2 Gifts instead of synchronizing awards as a read side effect.
- The real saved top five, retained definitions and Scriptures are visible in the scene/workbook. Assessment completion and lesson completion are separate. Assessment action uses the authenticated native `channel=app` route, not the public form. Existing finish action returns to the established Field Kit card.

## Presentation

Persistent six-stop trail: 3×2 on portrait phones; six columns on desktop. Saved progress bar and truthful completed count remain visible while reading; Back to scene is always available. Terrain map remains a secondary native disclosure and preserves the approved descending600→100 artwork. Opening the workbook scrolls its title below the sticky trail. Reading surface is opaque warm paper with16px minimum phone body text.

All six new scene WebPs are newly generated, detailed reinterpretations of the approved concept's direction, not recovered original detail or CSS upscales. Native sizes: scenes1/3/5 1086×1448; scenes2/4/6 1024×1536. New files live in `public/brand/spiritual-gifts-mobile`; all previously tracked artwork is retained unchanged. Classroom ranger/desk, departure Field Kit, deep jungle, sunlit clearing, private reflection fire (not Camp Circles), river overlook retained. Desktop cover crops the portrait compositions; no claim of native4K desktop art.

## Verification

- `node tests/spiritual-gifts-assessment-gate.cjs`: actual server completion/GET and exact-owned reader with in-memory fresh/draft/completed/legacy/owner-review/sequential fixtures; no external calls or real writes.
- Existing `spiritual-gifts-navigation`, `spiritual-gifts-email-lifecycle`, `sandbox2-real-owner-access`, `environment-isolation`, `course-auth-origins`, `course-card-origins` suites.
- `npm run build -- --webpack` includes optimized compilation/typecheck.
- `node scripts/verify-spiritual-gifts-mobile.mjs`: native Chromium320/390/430/768/1280/1920 portrait/desktop acceptance, all12 exact source lessons, actual owner saved-result association, fresh/partial/complete checklist fixtures, missing assessment beats owner-review/query/cache, anonymous denial, native menu/focus, reduced motion, sticky trail/title geometry. Non-GET browser requests intercepted: no actual saves/submissions/report generation/emails.
- `SG_BASE=https://dydd-online-school-sandbox-2.vercel.app` runs same hosted matrix. `scripts/verify-spiritual-gifts-mobile-book.mjs` follows the established personal Field Kit book entry.
- Durable receipts, actual screenshots, generated-art provenance, protected-project/alias comparison and six-table owner record hashes: workspace `outputs/dydd-spiritual-gifts-mobile-fix-2026-12-07/`.

Limits: Chromium touch emulation is not physical iPhone/Safari certification. Live learner writes and assessment submissions deliberately not performed; real scoring/save paths are covered by in-memory action fixtures. No owner scores or completion rows are edited.
