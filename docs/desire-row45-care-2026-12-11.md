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

## Released and hosted verified

Application SHA `489537e6e9b5e16a5f4c8c92463103b865487b60`, deployment `dpl_FEw58hjsBrR9YkLNCC8cvu4gubo3`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`; canonical stable alias verified by guard. Original sandbox, production and owner deployments unchanged.

Review: https://dydd-online-school-sandbox-2.vercel.app/journey?lesson=desire-desire-why-you-say-think-live-and-love-the-way-you-do-48

Local and published1920/1280/768/390/320 matrices PASS: all five authored prompt controls, two stages, complete teaching and16chartcells, keyboard controls, image loads, no document overflow and zero runtime errors. Retained companion audio clock advances; actual hosted desktop+390CARE screenshots visually inspected. Published actual reader's isolated five-answer failure/retry/Next/reopen test PASS. Field Notes current/history/archive at1280/390/320 and explicit fixture save/reopen PASS.32protected product files (including lantern/Pathfinder/save paths) remain byte-identical to baseline; two intentional shared metadata adapters are separately tested with unchanged neighboring runtime lesson mappings.

`CARE_OUT=<dir> node scripts/verify-desire-row45-care-anonymous.mjs` PASS: real empty-browser Trails book → Journey → native Course Outline → target Desire lesson, exactly Connect/Reflect and five controls, no course API/mutation requests. This is the real no-login review path, not an invented learner report. Anonymous review intentionally does not persist; ordinary authenticated controls retain established persistence behavior.

Test-only corrections: first persistence harness assertion ran before its asynchronous five-answer retry finished; corrected harness awaits completion. Existing Field Notes browser harness used outdated `Edit my reflections` text; corrected to current `Edit reflections`. First new anonymous harness tried matching the whole button text rather than the actual nested title; corrected to exact native sidebar title. All final reruns PASS; no application changes or additional deployment were needed for these harness fixes. No real learner persistence or physical Safari certification claimed.

Final D45/F45/H45 rich source recheck byte-identical. Source spreadsheet and real learner data never modified. Docs/test-only follow-up commit does not replace the exact application deployment SHA above.
