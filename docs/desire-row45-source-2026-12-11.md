# Desire row45 — Sandbox2 only

Scope: source spreadsheet `1GTyYUL883YogJ9n46WyUyhQBZpQuU9nCrMtRlbfP1l4`, gid0 / DYDD Journey Course, source row45 only. Stable application row48 / `desire-desire-why-you-say-think-live-and-love-the-way-you-do-48`. Exact source title: **Desire: Why you say, think, live, & love the way you do.**

Fresh read-only Sheets API headers and row45 grid fetched with formatted values, links and text-format runs. A Module, B Section, C Lesson, D Lesson Title, E Lesson Focus (blank), F Content (entire replacement teaching), G Image URL (blank), H CARE (blank; author still writing), I change notes. Sparse/saved IDs preserved. No source spreadsheet writes. Existing authored Dec10 illustration remains unchanged.

All previous teaching blocks and synthetic lesson summary/focus are replaced by F45. Exact teaching snapshot: `content/journey/desire-row45-source.json`. Scripture rendered in existing dark-green-bar indented callouts; no translation suffix added. The source's misspelled `new iamge here, full size` marker becomes a full-width interactive reference explorer, never learner prose. Chart text uses the exact separately supplied 16 cells.

`components/desire-reference-explorer.tsx` is a client leaf with four named native buttons, `aria-pressed`, selected text (not color alone), visible focus and native Space/Enter support. Canonical colors: Architect #D4A451, Artisan #647C9B, Shepherd #739D5E, Steward #5A496B. Four full-question cards render for the selected type; native disclosure opens the full unshortened comparison matrix. Narrow matrix scroll stays inside its labeled keyboard-focusable region. No assessment is inferred or fabricated; explorer selection is local only. Existing course navigation, audio, Pathfinder, lantern, prerequisites and saves remain unchanged.

CARE is pending the author's new text. Existing CARE wording, prayer, next step, all four existing active keys and historical answers remain byte-for-byte unchanged; no blank/unfinished H45 import, new activity or new key. No earlier lesson or source row46+ is edited. This release does not claim new CARE approval.

Checks:

- `node scripts/verify-desire-row45-source.cjs`: full F45 teaching, exact title and marker placement, all neighboring source drafts, existing CARE, existing illustration and active answer keys.
- `npm run typecheck` and `npm run build -- --webpack`.
- `CARE_OUT=<absolute-output> node scripts/verify-desire-row45-browser.mjs`: 1920/1280/768/390/320 actual reader; full text, four selector states, 16 comparison cells, keyboard, images, existing answer IDs, no document overflow or runtime errors. Uses existing owner SSR/session access; all course-reflection/progress reads and every browser mutation intercepted with isolated in-memory fixtures. No learner save/progress/award/round writes; not a live-persistence claim.
- Hosted repeat: `CARE_BASE=https://dydd-online-school-sandbox-2.vercel.app CARE_OUT=<absolute-output> node scripts/verify-desire-row45-browser.mjs`.

Guarded release uses `node scripts/deploy-sandbox2.mjs` only after explicit target branch commit/push. Guard checks project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, exact pushed SHA and canonical stable alias; original/live/owner deployment IDs remain unchanged. Release receipt and screenshots live in workspace `outputs/desire-row45/`; final release record appended after hosted acceptance.

Local browser review found the expanded matrix's intrinsic minimum width pushing the reader wider at768px. The explorer now contains inline sizing; the matrix scrolls inside its own labeled region. Empty source focus renders no empty focus pill. This containment fix is leaf-scoped; neighboring reader layout is unchanged.

Verification limit: the existing `tests/reflection-history.mjs` was attempted but failed at its default localhost3154 authentication transport. It briefly created an isolated random QA auth account, then its `finally` cleanup deleted it and verified no remaining test rounds/snapshots; `tmp/reflection-qa-active.json` confirms cleaned empty IDs. No existing learner content was touched. This test is NOT reported as passed, and no live save/persistence claim is made. Current-activities/archive/export checks use mock data and pass.

## Release receipt

Application commit `0fbd5878cd2c914aa16d427bf3f2253ee62cf4f6`, deployment `dpl_HrbZUMyqJg5obWzB9MSnpU4r54EH` READY. Guard verified exact Sandbox2 project/SHA/canonical alias and protected original/live/owner deployment IDs unchanged. Review: https://dydd-online-school-sandbox-2.vercel.app/journey?lesson=desire-desire-why-you-say-think-live-and-love-the-way-you-do-48 . Local final five-width matrix PASS and original/row45 combined source contract PASS. Independent static source/scope review PASS; only target qualifies for the empty-focus guard.34Pathfinder/lantern/workbook/catalog/legacy-key product files are byte-identical to3fe7a92.

The previous December11 source contract now delegates the authorized later row45 replacement to its dedicated exact-source test; it still checks all original Story changes and immutable neighboring lessons. Hosted repeat acceptance is recorded below after completion. Repository follow-up is documentation-only and does not replace the exact application release SHA.

Hosted stable-alias acceptance: five widths1920/1280/768/390/320 PASS; all four native selector states and full16comparison cells/source teaching/stable field IDs/images;0runtime errors/no horizontal document overflow with comparison expanded. Explorer width equals its reading-column width at every viewport. Actual hosted desktop source/explorer/matrix and390/320explorer screenshots visually inspected. Existing24second companion audio playback verified by advancing media clock (muted browser check, not physical speaker verification). In-memory request fixtures remain explicit; no learner persistence claims. A verification-only card-prose selector correction avoids CSS selector ancestor leakage in metrics and does not change/redeploy the application.

## Later authorized CARE follow-up

The author completed H45 after this teaching release. The fresh five-question Connect/Reflect CARE update is now released separately; see `desire-row45-care-2026-12-11.md`. Its current application SHA supersedes this page's earlier deployment. All pending-CARE descriptions above describe the earlier teaching release only.
