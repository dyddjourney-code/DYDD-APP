# Desire row45 CARE — Sandbox2 only

Follow-up to the teaching/explorer release in `desire-row45-source-2026-12-11.md`. Fresh read-only Sheets rich grid headers and row45 fetched December11; H header is CARE. Spreadsheet `1GTyYUL883YogJ9n46WyUyhQBZpQuU9nCrMtRlbfP1l4`, gid0. F45 matches the just-released teaching byte-for-byte. H45 now authored and explicitly approved for import; this supersedes the earlier pending-CARE note.

Stable lesson `desire-desire-why-you-say-think-live-and-love-the-way-you-do-48`, source row45/application row48. Authored heading: **The Reflections and the Desires of the Heart**. Full introductory paragraph and matrix direction preserved. Exactly two sections: Connect (four controls: Say, Think, Live, Love) then Reflect (one control). No invented Act/Explore activities. Exact source string retained in `content/journey/desire-row45-source.json`.

Connect reuses `…-care-connect` for Say; Think/Live/Love receive stable `…-care-connect-think`, `…-care-connect-live`, `…-care-connect-love`. Reflect reuses `…-care-reflect`. Legacy `desire-say-think-live-love` and `…-care-explore` remain untouched in persisted historical snapshots and earlier-activity history/export; no answer migration or deletion. The current catalog, workbook, Field Notes and text-download projection consume the same five canonical prompts. The shared mapper accepts explicit per-question stable IDs, so four authored questions in one stage do not collapse into a repeated first prompt. All other computed review lessons are unchanged.

Existing prayer preserved. Synthetic old next-step direction removed from this replacement CARE. F45 teaching, interactive explorer, illustration, companion audio, other lessons, Pathfinder and brass lantern preserved. Spreadsheet and real learner records never written. Deployment uses only documented guarded `node scripts/deploy-sandbox2.mjs` after exact branch commit/push.

Checks:

- `node scripts/verify-desire-row45-source.cjs`: fresh H45 exact heading/intro/stages/all five prompts; F45/explorer, image and19 neighboring drafts; concrete retired-key history/export and additive idempotent current metadata (isolated fixtures).
- `node scripts/verify-course-dec11-source.cjs`, `node tests/reflection-catalog.cjs`, `node tests/reflection-current-activities.cjs`, `node tests/reflection-export.cjs`; no actual email sent.
- `npm run build -- --webpack` (139routes) and `npm run typecheck`.
- `CARE_OUT=<absolute-dir> CARE_AUDIO=1 node scripts/verify-desire-row45-browser.mjs`: actual reader1920/1280/768/390/320, five controls/two stages, exact source/all16chartcells/selectors/keyboard/images/nooverflow/runtime; screenshots including CARE. Browser reflection/progress reads and writes intercepted, not live database persistence.
- `CARE_OUT=<absolute-dir> CARE_WIDTHS=390 node scripts/verify-desire-row45-care-persistence.mjs`: actual target reader with in-memory transport, all five answers edited, pause/blur behavior, immediate Next, injected failure/draft retention/retry and reopen. Existing established behavior is **lesson-boundary saving**, NOT pause/blur autosave; guide remains accurate and unchanged. Isolated harness waits for the full asynchronous five-answer retry transaction before asserting completion.
- Hosted repeat adds `CARE_BASE=https://dydd-online-school-sandbox-2.vercel.app` to both browser commands. Chromium mobile emulation, not physical Safari. No claim of real account/database-save certification.

Evidence: workspace `outputs/desire-row45-care/`. Final exact application SHA/deployment/alias receipt and hosted acceptance appended after release.
