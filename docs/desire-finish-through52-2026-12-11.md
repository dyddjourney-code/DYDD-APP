# Desire completed through source row52 — Sandbox2 only

Authorization: finish Desire with fresh authored rows49–52 and side notes; check48 continuity. Fresh read-only rich grid A1:Z1/A48:Z52 confirms **row48 itself also has explicit new-content/removal notes**, so those authored updates are included. Source spreadsheet `1GTyYUL883YogJ9n46WyUyhQBZpQuU9nCrMtRlbfP1l4`. Headers AModule/BSection/CLesson/DTitle/EFocus/FContent/GImage/HCARE/IDec11notes. No hyperlinks, rich-link runs or cell notes in target grid; sparse section labels inherit existing course. Notes are implementation instructions, never learner copy. No source writes.

Integration: rows46/47 worker completed and released7f8275b, docs/tests6c47712, before this worker edited shared repository. This release starts from6c47712 and preserves both records plus row45 explorer/exact five-question CARE. No concurrent integration/overwrites.

| Source row | Stable lesson | Authored change |
| --- | --- | --- |
|48|`desire-identity-and-desire-51`|Full F48 teaching; retain all David/identity/desire material; Psalm27:4 formatted in established Scripture callout. Remove named “Ask what the desire is promising you” exercise and CARE.|
|49|`desire-expertise-and-desire-52`|Keep existing teaching before “Choose the next level of readiness”; remove that lower exercise section and CARE.|
|50|`desire-story-and-desire-53`|Keep existing teaching before “Distinguish compassion from compulsion”; remove that lower exercise section and CARE.|
|51|`desire-precious-vs-worthless-54`|Keep existing teaching before “Examine a desire without despising yourself”; remove that lower exercise section and CARE.|
|52|`desire-niche-preparation-desire-55`|Keep teaching before “Write the line and test its usefulness”; replace existing Pathfinder activity introduction with full H52 invitation/three examples/Impassioned by line.|

No invented four-stage CARE at52: this remains the established Pathfinder declaration, one canonical persisted `desire-declaration` field shared with Field Notes/Field Kit/Niche/export. Stable historical keys and snapshot answers for removed48–51 CARE remain in earlier-activity history/export. The16actual prior keys include row48’s `strongest-insights-so-far` and `design-patterns-emerging`, not invented generated replacements; the other stages use their actual generated IDs. No migrations, deleted responses or learner writes. No replacement audio/images requested; all existing media unchanged. Obsolete synthetic focus/summary/next-step/prayer removed with retired exercises, not repeated as teaching.

Light copy cleanup is documented in `content/journey/desire-finish-through52-source.json`: “In the Psalm”→“In Psalm”; “listen to consider”→“listen and consider”; two rhetorical-question punctuation/grammar fixes. No substantive source omissions or new claims. Existing correct title spelling “Preparation” kept; no slug renumbering.

Three small presentation adapters: optional paragraph/list Pathfinder intro blocks render author examples as semantic bullets; existing source-intro adapter selects the current module’s canonical declaration instead of hardcoded Story; source title overrides optional. Story’s Coming From introduction/key unchanged. All other lessons have no new field and retain existing renderer. Backend/auth/gates/save/export/Pathfinder builder/media unchanged.

## Verification commands

- `node scripts/verify-desire-finish-source.cjs` — exact F48/H52 + documented polish; precise section boundaries, noCARE48–51, canonical declaration,16retired keys/history/export;15otherdrafts including45/46/47 exact.
- `node scripts/verify-course-dec11-source.cjs` — earlier Story/45/46/47 exact contracts; authorized new targets excluded only from obsolete unchanged-neighbor assertions and covered by new contract above.
- `npm run build -- --webpack`; `npm run typecheck`; reflection catalog/current activities/export; Field Kit separation; Journey gate; Pathfinder payload validation; `git diff --check`.
- `CARE_OUT=<absolute> CARE_AUDIO=1 node scripts/verify-desire-finish-browser.mjs` — five target lessons ×1920/1280/768/390/320, full source text and examples, exact keys/controls, semantic bullets, image loads, no overflow/runtime errors and screenshot review.
- `CARE_OUT=<absolute> node scripts/verify-desire-finish-persistence.mjs` — actual row52 reader one canonical declaration edited→pause/blur(no autosave in existing lesson-boundary model)→immediateNext503→draftretention→retry→Next→reopen. Entire HTTP storage transport in memory, no learner DB writes.
- `ROWS_OUT=<absolute> node tests/reflection-desire-finish-browser.mjs` — actual shared Field Notes client at1280/390/320; source current fields, real retiredrow48 key/history/revisions, read-only archive; canonical declaration explicit save/reopen.
- Neighbor matrix: `CARE_WIDTHS=1920,390 CARE_SLUGS=desire-desire-why-you-say-think-live-and-love-the-way-you-do-48,desire-aligning-desire-with-purpose-49,desire-will-vs-ways-50` with same browser script, row45 actual retained audio playback and five controls, row46 noCARE, row47 exact four controls.
- Repeat target matrix/persistence with `CARE_BASE=https://dydd-online-school-sandbox-2.vercel.app`; actual anonymous book/sidebar entry: `CARE_OUT=<absolute> node scripts/verify-desire-finish-anonymous.mjs`.

Release only via `node scripts/deploy-sandbox2.mjs` (pushed exact SHA, pinned Sandbox2 project/branch/canonical alias, protects original/live/owner). Evidence: workspace `outputs/desire-finish-through52/`. Hosted final receipt/acceptance appended after completion.

Honest limits: browser and Field Notes persistence are isolated in-memory fixtures, not real learner DB certification. Chromium touch emulation, not physical Safari. Anonymous course review intentionally does not persist. No source/learner writes, notifications or protected-environment changes.

## Published acceptance

Application SHA `b7c9aaad7958a550cc467ca9b7dcdaea471ab2af`, deployment `dpl_E9nBr5QbrHJv66AnruhXxoJQGwDD`, exact pinnedSandbox2project/canonicalalias READY verified; original/live/owner targets+canonicalaliases unchanged. All8Desirelessons reviewable. Local25+hosted25targetcases/allfivewidths PASS, sixlocal+sixhostedneighbor45/46/47cases PASS, zeroJSerrors/overflow, full source/examples/keys/images verified. Allfivewidth local+hosted teaching/activity review sheets personally inspected; full desktop teaching/Niche and actual390anonymous+320viewport inspected.

Local+hosted onecanonicaldeclaration edit→pause/blur(no autosave, establishedlesson-boundarymodel)→immediateNext503→draftretention→retry→Next→reopen PASS, alltransport in memory. SharedactualFieldNotes client1280/390/320 current/history/archive+canonicaldeclarationexplicit save/reopen PASS; actual16retiredIDs preserved in source/history/export fixtures. Actualemptybrowserbook→Journey→CourseOutline→DesireNiche PASS, onefield/threeexamples/nocourseAPIrequestsorwrites. Localretainedrow45audio actualclock advanced0.526/24.288seconds.1082protectedproductfiles and15otherdrafts incl45/46/47 exact.

Test evidence corrections only: initial sourcehistory test assumed generated Identity keys; corrected to actual `strongest-insights-so-far` / `design-patterns-emerging`, finalrerunPASS. Chromium320full-element capture paints existing offscreen skip-link artifact; actualviewport has nooverlay, computedunfocusedtop−100/bottom−55verified. Browserharness now records actualviewportproof. No productchange or seconddeployment for docs/test-only followup. Owned3158server stopped, no source/learner/emailwrites. Final receipts, all8lessonlinks, source mapping and limits in workspace HANDOFF/FINAL-QA/FINAL-ALIAS-RECHECK.
