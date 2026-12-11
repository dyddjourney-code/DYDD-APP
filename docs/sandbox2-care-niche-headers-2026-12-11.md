# Approved CARE / Niche presentation — Sandbox2 only

Scope: every actual Journey CARE workbook and Niche Pathfinder, How to C.A.R.E. introduction, and Niche body typography/references. Original/live/owner are protected by the existing guarded `scripts/deploy-sandbox2.mjs` project/SHA/alias comparison. Authorization includes implementation and Sandbox2 deployment only.

Uses source-faithful-course-lessons and design-taste-frontend. Existing `dydd-course-outline`, `dydd-journey`, review/expertise data, authored questions, stable answer IDs, catalog, Field Notes, persistence and assessment/business logic remain unchanged. This is presentation work, not a spreadsheet curriculum rewrite. The approved preview is visual direction only; no sample preview prompts replace real authored text.

Shared `JourneyCareDirections` renders the first distinct header slice: four established green C.A.R.E. badges and gold-lantern forest CARE Guide; Pathfinder has a brass NICHE PATHFINDER sign and trail-sign Guide. No repeated stage subtitle or discoveries tagline. Native modal retains saving/privacy/retry instructions; Pathfinder describes existing save/review behavior without claiming a future document builder. Purpose copy remains authored, except the existing default builder claim is replaced in presentation with a working-piece explanation.

Introduction uses the exact four authored definitions in lighter high-contrast tiles, with explicit saving directions before the existing Small reflections closing callout. Niche prose uses consistent body sizing/weight, retaining semantic headings and Scripture structures. `learnerReference` strips instructor class-deck metadata and sorts Book before Workbook, formatting only existing numbers; source metadata is unchanged.

## Future concept — explicitly not implemented

Assemble an ordered niche declaration document from the learner's own niche responses; allow adding/copying selected sections, with a submenu of other chapter reflections. This is a future concept, not a feature promise in current learner guides.

## Inventory

38 CARE workbooks / 148 fields (36 CARE + 2 DesignID CARE); 12 Pathfinder workbooks / 20 rendered fields. Reused canonical answers remain shared; current catalog has 161 unique source-defined keys. All 13 Niche chapter lessons, identity's Niche lesson and CARE introduction bring the matrix to 55 sections per width.

## Release and QA procedure

- `npm run build -- --webpack`; `npm run typecheck`; current catalog/activities/Field Notes/gate contracts; `git diff --check`.
- `CARE_BASE=http://localhost:3158 CARE_OUT=<absolute output> CARE_WIDTHS=1280,390,320 node scripts/verify-sandbox2-care-niche-headers-dec11.mjs`.
- Matrix includes every actual workbook, all Niche module lessons, identity's Niche lesson, and CARE intro. Browser mutation/progress/reflection requests are intercepted with existing-answer fixtures. No actual learner writes.
- Published repeat sets `CARE_BASE=https://dydd-online-school-sandbox-2.vercel.app`. Actual native mouse/touch, modal Close/Escape/focus/Tab, stable question IDs, fixture answers, no overflow and runtime errors.
- Commit with John's established author; push only Sandbox2 branch, then `node scripts/deploy-sandbox2.mjs`. Never use deploy-sandbox.mjs.
- Output/evidence folder: workspace `outputs/sandbox2-care-niche-headers-dec11/`. Chromium emulation, not physical Safari; intercepted fixtures do not establish actual signed-in database-save behavior. Existing persistence code is unchanged.
