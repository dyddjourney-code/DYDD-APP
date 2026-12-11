# December11 source changes — Sandbox2 only

Source: spreadsheet `1GTyYUL883YogJ9n46WyUyhQBZpQuU9nCrMtRlbfP1l4`, fresh gid0 **DYDD Journey Course**, rows1–44 inclusive. Read-only Google Sheets API grid includes formattedValue, hyperlinks and textFormatRuns. Current actual headers: A Module / B Section / C Lesson / D Lesson Title / E Lesson Focus / F Content / G Image URL / H CARE / I **chnaged on Dec 11** (source typo). No source writes. Starting app fa3729cf2e3ef0062b7d4b77d0a846a5d67ba7bb.

11 changed Story lessons plus restored row30 artwork visibility (12 substantive lesson changes). Earlier marked rows23/32 already match; row26 discussion deferred. Current row40 and every source row45 onward unchanged. Source row numbers are NOT historical stable slug suffixes. No real learner writes or schema changes. Pathfinder implementation and illustrated brass lantern assets remain unchanged; five removed CARE activities are no longer rendered but stored/history/export entries are not deleted. Existing instruction-only stages have no manufactured response controls.

## Row-by-row audit

| Row | Source title | I marker | Result |
| --- | --- | --- | --- |
| 1 | Lesson Title | chnaged on Dec 11 | Header inspected; fresh column mapping confirmed. |
| 2 | Welcome to Discover Your Divine Design |  | Unmarked — preserved unchanged. |
| 3 | Course Outline & Objectives |  | Unmarked — preserved unchanged. |
| 4 | How This Journey Works |  | Unmarked — preserved unchanged. |
| 5 | Course Resources |  | Unmarked — preserved unchanged. |
| 6 | What is DYDD? |  | Unmarked — preserved unchanged. |
| 7 | Grace |  | Unmarked — preserved unchanged. |
| 8 | On Purpose For Purpose |  | Unmarked — preserved unchanged. |
| 9 | D.E.S.I.G.N |  | Unmarked — preserved unchanged. |
| 10 | How to C.A.R.E |  | Unmarked — preserved unchanged. |
| 11 | DYDD Assessments |  | Unmarked — preserved unchanged. |
| 12 | Pathfinder (Niche) |  | Unmarked — preserved unchanged. |
| 13 | On Purpose |  | Unmarked — preserved unchanged. |
| 14 | Handiwork |  | Unmarked — preserved unchanged. |
| 15 | Who Vs. Whose |  | Unmarked — preserved unchanged. |
| 16 | Good Works |  | Unmarked — preserved unchanged. |
| 17 | Niche |  | Unmarked — preserved unchanged. |
| 18 | Assessment Time: DesignID |  | Unmarked — preserved unchanged. |
| 19 | The DesignID Lens: What is in the report? |  | Unmarked — preserved unchanged. |
| 20 | Identity among believers |  | Unmarked — preserved unchanged. |
| 21 | The Design Reflections and Love |  | Unmarked — preserved unchanged. |
| 22 | Love your neighbor as yourself |  | Unmarked — preserved unchanged. |
| 23 | Reflections and One Anothering | yes, CARE Edited | Already exact: all three questions, authored explanations and instruction-only Explore match fresh H23; preserve current stable IDs and no extra Explore field. Cache identical existing authored artwork locally for reliable browser delivery. |
| 24 | Niche Preparation: Identity |  | Unmarked — preserved unchanged. |
| 25 | The Journey To Expertise |  | Unmarked — preserved unchanged. |
| 26 | Talent | Let's discuss making a fast talent survey that can help populate Connect. pop-up that once completed opulates the box but is still editable. | DEFERRED discussion-only talent survey; current lesson and answers unchanged. |
| 27 | Competence |  | Unmarked — preserved unchanged. |
| 28 | Expertise |  | Unmarked — preserved unchanged. |
| 29 | Being Vs. Doing |  | Unmarked — preserved unchanged. |
| 30 | Applied Capacity | image added | Already same authored bulb artwork. G30 uses format=500w; identical asset cached locally at2500w for quality. Fixed existing forest-theme image hiding so the requested artwork actually appears. |
| 31 | Connecting Identity & Expertise |  | Unmarked — preserved unchanged. |
| 32 | Niche Preperation: Expertise | Teh reference to the Workbook should just list page numbers, no reference to class deck for any Niche work. | Already implemented: shared learnerReference removes class-deck references and displays workbook page numbers; source metadata preserved. Cache identical existing artwork locally for reliable browser delivery. |
| 33 | Why Story Matters | Remove the entire Gather before you interpret section from the lesson; CARE: Remove this CARE from the lesson and course. | Remove Gather before you interpret heading and full section; remove CARE activity (history retained). |
| 34 | God never wastes a hurt | Remove the entire Recieve before you offer section from the lesson; New CARE to use - only has one Connect block and no other CARE elements. | Remove Receive before you offer heading/full section; replace CARE with authored H34 title and one Connect field only. |
| 35 | What is a testimony? | Remove the CARE from this lesson. We will be changing the one for Paul's Testimony to cover both lessons. | Remove active CARE activity; teaching unchanged; historical answers retained. |
| 36 | Paul's Testimony | New Lesson content in cell 36F, remove the entire Borrow teh framework section; New CARE in 36H | Replace full teaching with F36; removes Borrow the framework section. Replace CARE with exact H36; Act is instruction-only, three response fields, four stages. |
| 37 | Family & Culture | Remove the Choose what you will carry section; New care content | Replace teaching with authored F37 (includes Joseph/Daniel additions); removes Choose what you will carry. Exact H37 stages; Explore instruction-only, three response fields. |
| 38 | Your Work Matters | remoce the last two paragraphs from the offfer the tools already in your hands section | Remove only last two paragraphs of Offer the tools already in your hands; preserve heading, first two section paragraphs and CARE. |
| 39 | Your Church Story | remove the Move from observation toward healthy partisipation section | Remove Move from observation toward healthy participation heading/full section; preserve CARE. |
| 40 | Divine reflections within your stories |  | Unmarked — preserved unchanged. |
| 41 | What is learned helplessness? | remove the section: Practice a small, truthfull choice; remove the CARE section | Remove Practice a small, truthful choice heading/full section and active CARE. |
| 42 | Shadows: Anxiety & Fear | Remove the section: Listen to teh signal...; Remove the Care section; Make the image larger and place it between teh first and second paragraphs.  | Remove Listen to the signal without obeying every fear heading/full section and active CARE. Move existing authored artwork uncropped/larger between first and second prose paragraphs. |
| 43 | From fear to alignment | Remove teh section: Build a next...; Remove the CARE section | Remove Build a next-response plan heading/full section and active CARE. |
| 44 | Niche Preperation: Story | remove the section: Draft, test, ...; Update the CARE content  | Remove Draft, test, and choose a next experiment heading/full section. H44 becomes Pathfinder introduction; preserve single canonical story-declaration ID shared with final Niche and builder. |

## Exact pending discussion — I26

> Let's discuss making a fast talent survey that can help populate Connect. pop-up that once completed opulates the box but is still editable.

Question for John: Which talent categories/options should the quick survey use, and should its result append to or replace existing Connect writing? No survey, modal, generated answer, or rewrite has been implemented. Talent remains unchanged.

## Persistence and release boundaries

All current prompts come through getWorkbookExperience → reflectionReviewQuestions; Pathfinder reads the same current source catalog. Current-round metadata upgrades retain historical keys/answers; archived snapshots stay unchanged; export still includes historical entries. No saved responses, assessment records, declarations or progress were written. No new API/database behavior. The row44 canonical `story-declaration` wording remains “Coming from...” at early/final points; authored introduction is presented at the early Story waypoint.

Run `node scripts/verify-course-dec11-source.cjs` for exact F36/F37/H34/H36/H37, removal, stage/field, canonical key and immutable-neighbor checks. The previous November19 four-section tests require four-stage CARE in every draft and are superseded for this authorized subset by the December11 tests, not evidence of current intended design.

Guarded release: `node scripts/deploy-sandbox2.mjs` after checks, explicit commit/push to existing Sandbox2 branch. Protected original/live/owner deployment IDs must remain unchanged. Final receipt and hosted verification are recorded separately.

## Image-delivery correction from actual browser review

Local Chromium found three existing external Squarespace image loads failing; Python HTTPS read probes returned200 and valid images. Exact existing/source bytes are cached under public/images/journey-dec11 with source URLs and SHA256 in content/journey/dec11-image-source.json. This does not replace artwork with generated alternatives. Actual review also found row30 bulb art hidden by the existing global forest image reset; a narrowly scoped display override restores it. Both issues are explicitly part of validating the marked image row and earlier already-matching marked lessons.

## Verification evidence (local acceptance)

- Build139routes and TypeScript PASS. Source fidelity/unchanged-neighbor contract PASS. Current activity catalog136keys and history/export/current/archived-route regressions PASS. Reflection catalog/export, FieldKit separation, DesignID gate, environment isolation and Pathfinder payload tests PASS.
- 14marked/reconciledlessons ×1920/1280/768/390/320 =70actual-UI cases PASS, zero overflow/runtime errors, all images loaded. Existing owner authentication is read-only; all browser reflection/progress reads and writes are isolated in-memory fixtures, and all browser mutation requests are intercepted. No fake assessment/report written.
- Native React completion/save-boundary fixture PASS: reflection failure prevents completion; completion failure preserves draft/position; retry advances; existing-completed navigation avoids extra write; checkbox retry remains in place; missing-report owner review never posts completion. Existing fixture loader only tried `.tsx` after extensionless local imports and failed on `.ts`; a temporary verification-only copy adds `.ts` fallback. No product fix or real database mutation. Proof retained in workspace outputs/course-dec11/save-boundary-proof.json.
- Source-faithful-course-lessons skill used. Exact cached bytes and stable IDs verified, removed current activity fields retain historical export/snapshots. Pathfinder implementation/API/storage and brass-lantern asset byte-identical to fa3729c.
- Local screenshot review led to full-width sole Connect and retained source line breaks (not new content). Final scoped style checks and hosted acceptance are recorded with release receipt.

Review entry: https://dydd-online-school-sandbox-2.vercel.app/journey ; use the established owner account and Course Outline. Targeted links include `?lesson=story-pauls-testimony-38`, `?lesson=story-shadows-anxiety-and-fear-44`, and `?lesson=story-niche-preparation-story-46`. Links never grant save/completion privileges.

## No-write verification boundary

The existing authenticated GET `/api/course-reflections` may update current prompt snapshots/recover legacy Pathfinder aliases, and GET `/api/course-progress` may sync awards. Consequently every browser request to those endpoints (including GET) is intercepted in the course matrix. Browser non-GET requests and metadata reads are also intercepted. Existing owner cookies/SSR rendering and real static assets are used; round/progress/question response fixtures are in-memory only. This verifies actual deployed reader/source rendering and sidebar behavior, not real learner saves or unchanged owner eligibility. No actual learner save/round/progress/award call is used as a test. An additional proposed real-GET owner test was NOT run after this side-effect inspection.

## Published release acceptance

Application commit `d639a257c36f62bfcceb99f69e40fd562ac1a181`; deployment `dpl_GCRpy1jumMRnBRhQwHhyaU4YmCkb`, exact project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, canonical https://dydd-online-school-sandbox-2.vercel.app . Guard verified exact pushed Git SHA, project, stable alias and unchanged original sandbox/live/owner production deployment IDs.

Hosted actual UI: 14marked/reconciledlessons×1920/1280/768/390/320 =70cases PASS. Exact teaching/activity text and saved control IDs; five removed activities absent; one Connect only; instruction-only stages field-free; all images loaded; no runtime errors/horizontal overflow. Real hosted desktop Paul's testimony,320oneConnect and uncropped Shadows screenshots personally inspected. Local70fullmatrix+20finalstylecases PASS. All tests use isolated browser round/progress fixtures, not real learner persistence writes. Latest source formatted text, hyperlinks and text runs re-fetched read-only before release and unchanged.

Workspace receipts/evidence: `outputs/course-dec11/FINAL-RELEASE.json`, `FINAL-QA.json`, `source-recheck.json`, `save-boundary-proof.json`, `hosted-wide/`, `hosted-mobile/`, row-by-row audit. A tests/docs-only follow-up records this receipt and extra source assertions without replacing the application deployment.
