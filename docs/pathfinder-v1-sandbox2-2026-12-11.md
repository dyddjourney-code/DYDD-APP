# Pathfinder v1 — Sandbox2 only — December 11, 2026

Authorized approved concept: workspace `outputs/pathfinder-builder-concept-dec11`. Scope is real private declarations and characterful CARE lantern, no downloads/email/AI and no original/live/owner release. Uses source-faithful-course-lessons, design-taste-frontend and Supabase skills.

## Experience

`/pathfinder` is an authenticated private document workspace. Discovery Center Journey Field Notes summary and Reflections include entry links. Niche Encouraged by, Congratulations and What's Next offer a builder entry without moving lessons or changing source questions. The guide also explains source answers versus document snapshots.

Narrative order: Identity → Story → Expertise → Desire → Gifts → Niche → Encouragement. Course chapter order remains Identity → Expertise → Story → Desire → Gifts → Niche; source chapter numbers stay 1,3,2,4,5,6,6. Seven sections, editable title and blocks, explicit source/excerpt insertion or chosen-block replacement, reorder, remove/Undo, whole-document editing view, multiple declaration picker, archive/restore, saved history restore and comparison on revision conflicts. Mobile native dialog drawer/sources sheet provides inert background, Escape and focus return.

No synthetic learner data shipped. Source endpoint reads owner-filtered current/earlier Journey rounds and latest answer revisions. Current definitions come from `reflectionReviewQuestions`, not frozen prototype questions; existing stable IDs remain canonical. Legacy Pathfinder answer fallback is read-only, never adds/replaces a reflection. Review/edit links open the same original round/answer; no duplicate blank submissions. Missing assessments stay unavailable. DesignID uses the existing saved-report projection, including capacity; Spiritual Gifts uses saved snapshot highlights only. Source refresh is explicit, source changes never rebuild the document, changed provenance supports compare. Inserted copies preserve original question/round/revision/capture time/full answer while editable excerpt text stays independent.

Server-owned multiple records use additive migration and immutable snapshots; details in `pathfinder-backend.md` and `pathfinder-api-contract.md`. Explicit save uses revision + mutation UUID. A failed request retains text and retries with identical UUID until the payload changes. Newer account versions can be compared, used explicitly, or the working document forked as another declaration. Save only clears the exact confirmed snapshot; edits made during a request remain unsaved. Owner-scoped device recovery and last destructive Undo complement (never replace) server storage. Native leave warning covers unsaved work. Archive is indefinite/reversible, not deletion or a silently imposed 30-day policy.

CARE icon: shared 36×48px illustrated SVG with open handle, vented brass cap, glowing glass chamber, flame, cage rails and base. Applies all shared actual CARE Guide headers; Pathfinder retains its different signpost icon. No authored lessons or source metadata changed.

## Verification commands

- `npm run build -- --webpack`; `npm run typecheck`; `git diff --check`.
- `node tests/reflection-catalog.cjs`; `node tests/field-kit-notes-separation.cjs`; `node tests/journey-designid-gate-client.cjs`; `node tests/pathfinder/validation.mjs`.
- `PATHFINDER_LIVE_TEST=1 node tests/pathfinder/persistence.mjs` real isolated Auth/RPC checks and cleanup.
- `PF_BASE=http://localhost:3158 PF_OUT=<workspace-output> node scripts/verify-pathfinder-builder.mjs` actual component with isolated in-memory API fixture. Repeat canonical Sandbox2 URL after release.
- `NO_PROXY=localhost,127.0.0.1 PF_BASE=http://localhost:3158 PF_OUT=<workspace-output> node scripts/verify-pathfinder-hosted.mjs` real cookie-authenticated HTTP + browser persistence/isolation, temporary `example.invalid` identities with cleanup. Repeat canonical Sandbox2 without local proxy override.
- CARE header matrix `scripts/verify-sandbox2-care-niche-headers-dec11.mjs`, focus widths and representative/all CARE units. Fixtures intercept browser learner writes; distinguish from real isolated persistence checks.

Evidence: workspace `outputs/pathfinder-builder-v1-dec11/`. Initial fixture run exposed the test locator considering buttons inside closed details visible; corrected with native `checkVisibility()`, no product restore behavior changed. Initial Node localhost HTTP run hit the environment proxy; NO_PROXY fixed it. QA screenshots exposed inherited forest form themes on the new page; `/pathfinder` now owns its full-width approved paper workspace through AppChrome, without changing other pages.

## Remaining deliberate limits

No export, email, sharing or AI. No automatic document autosave or automatic source replacement. Sources are refreshed manually, not pushed live. No hard declaration count cap; explicit 500-row API pages avoid default truncation, but picker search/virtualization is future work. History is server durable; Undo before the first save is owner-scoped device recovery, not a server revision. Chromium desktop/mobile emulation, not physical iPhone Safari or screen-reader testing. Sign-in is required; anonymous course-art review cannot save private learner documents. Direct RPC requires trusted authenticated ownership and size/object checks; HTTP additionally validates full shape. Source report lookup retains existing exact-email legacy linking behavior; no learner answers are rewritten.

## Release acceptance

Guarded Sandbox2 release initially published `f9065e574a6487b9526ca327e33052fd892f29ae` / `dpl_BMjQdYBY517FThkCTuoCNU1k5uQv`; exact project/SHA/stable alias verified and original/live/owner production deployment IDs unchanged. Hosted 13 builder behavior groups pass at1280/390/320; 18 real cookie-authenticated HTTP/browser checks pass (two isolated identities removed, no remaining declarations); 16 separate live Auth/RPC isolation checks pass. Real saved-owner source GET succeeds read-only with saved Niche answer and existing DesignID/Gifts projections, without logging answer values. Two established Discovery notebook/reflection entry URLs return the real builder link; final What's Next mobile entry is asserted and screenshot captured.

Actual screenshot inspection caught two global forest resets: dark `!important` form colors and blanket-hidden Journey images. Scoped workspace ink/light form overrides and an explicit visible lantern rule fix both without changing other pages. Final hosted screenshots confirm readable sans-serif paper workspace and an actual visible 36×48 brass lantern, including narrow phones. All38 actual CARE workbooks consume this shared guide. Representative CARE plus Pathfinder headers pass six hosted1280/390/320 cases; saved source IDs/answers and native Close/Escape/Tab focus remain preserved.

A final keyboard-only follow-up expands the Guide focus loop to include its new Pathfinder anchor (the earlier single-Close trap would otherwise skip it). This shared-guide-only follow-up is published with the same guarded procedure; final exact application SHA/deployment receipt and evidence are recorded in workspace `outputs/pathfinder-builder-v1-dec11/FINAL-RELEASE.json` and the feature memory note. The private builder/storage files remain identical to the fully verified prior release. QA fixture records are intercepted in memory, never shipped or inserted as learner data. Real persistence identities are synthetic isolated test identities with scoped cleanup, not customer records.
