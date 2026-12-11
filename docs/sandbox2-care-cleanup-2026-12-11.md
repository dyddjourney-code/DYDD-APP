# CARE presentation cleanup — Sandbox2 only — 2026-12-11

## Scope
Explicit authorization: entire DYDD Journey Course CARE presentation, Sandbox2 only. Baseline `0729c4a2678387aec53caa9767e7a2ab64c76f13`. No authored questions, lesson prose, stable answer keys, storage, auth, billing, other courses, or other environments changed. Pathfinder and read-only CARE introduction remain unchanged.

## Implementation
`JourneyCareDirections` is the shared help renderer used once by every actual CARE workbook, including special Identity, DesignID, Expertise and review lesson renderers (38 workbooks total). It now renders a compact top-right help trigger and native modal dialog. Modal has accessible title, autofocus Close, native Escape/inert background, explicit Tab/Shift-Tab containment, restored trigger focus and viewport-constrained scrollable layout. Guidance covers combined completion/Next/departure saves, no pause/box switching saves, Saved/error retry, editing on return, Field Notes, active Circle eligibility and no automatic sending/posting.

`ReflectionAnswer` has an opt-in presentation-only `care` flag, applied to every CARE answer callsite. It suppresses the repeated boundary-save helper, visually hides the associated label (retaining the label in accessibility tree), and uses `Your reflection…`. Preview-only not-saved warnings remain truthful. Save handlers, statuses/retry controls, discussion controls, historical answer lookup and Field Notes remain unchanged.

## Verification
- `npm run typecheck`; `npm run build -- --webpack`; `git diff --check`.
- Existing reflection catalog, Dec10 source fidelity, Field Kit/Notes separation and client DesignID gate contracts.
- `node tests/reflection-lesson-boundary.mjs`: actual shared React components + isolated local HTTP fixture, 18 cases across five courses and 1280/390/320; combined boundaries, no pause/blur save, failure/retry, reopening, sidebar/Back navigation and explicit Field Kit save. No real database writes.
- `CARE_BASE=http://localhost:3158 CARE_OUT=<path> node scripts/verify-sandbox2-care-cleanup-dec11.mjs`; repeat canonical Sandbox2. All 38 CARE workbooks at desktop/390/320, stable keys, preserved prefilled fixture answers, one top-right trigger per block, hidden labels and updated placeholder, complete guidance, keyboard/touch Close/Escape/focus, no horizontal overflow or runtime errors. Every browser mutation and reflection/progress read is intercepted; owner SSR snapshot reads only. This does not claim physical Safari or real learner-save verification.
- Older `journey-who-whose-source.cjs` compares entire course to an obsolete historical baseline (fails on previously deployed Field Notes wording/Dec10 images); no authored source touched here. `course-scene-save-fixture.cjs` has pre-existing extensionless dependency loader failure; the current actual-component boundary harness above passes instead. These tests were not altered.

Release receipt and final acceptance details are recorded in workspace `outputs/sandbox2-care-cleanup-dec11/` and final handoff. Deploy only via guarded `scripts/deploy-sandbox2.mjs`, which validates project, branch, pushed exact SHA and stable alias, and compares original/live/owner protected production deployments.

## Verification harness follow-up
The initial native touch harness could tap before post-navigation heading focus and source-image layout settled. The verification-only follow-up waits for image decoding and two animation frames, and asserts the target owns the actual center hit before native taps. This is not an application fix and does not require republishing the identical application. Deployed application remains `9c792bd30fa27982bf1611614ca192351431d768` / `dpl_FWJMKaUvmBbM41KGmUn8nVLpDDHc`. Final hosted matrices are the authoritative final-CSS desktop/mobile evidence; retained earlier raw local failures explain the harness correction.
