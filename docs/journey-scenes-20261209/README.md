# DYDD Journey — eight held arrivals, 2026-12-09

State: local implementation only. No commit, push, deployment or learner writes.

## Scope and preserved contracts

Owned changes: `components/journey-course-navigator.tsx`, its CSS module, `public/brand/journey-scenes/*`, this directory. Other concurrent shared-checkout changes are not this worker's work.

Eight existing modules / **71 existing lessons** remain in exact course order: Welcome & Orientation (4), What Is DYDD? (7), Identity (12), Expertise (8), Story (12), Desire (8), Gifts (7), Niche (13). See `curriculum-inventory.json` for stable lesson IDs and original media/audio references. No outline, CARE response key, report snapshot, progress hook, reflection store or eligibility rule was edited.

Initial entry and cross-module navigation hold the current module's arrival. Continue with [current module] deliberately opens its FIRST lesson. Same-module Previous/Next and eligible lesson selection stay in the reader. Close waits for the existing reflection flush, pauses playing lesson audio and returns to the same module scene. The existing progress/position paths remain; there is no second completion store and no completion-on-scene-visit. Saved position chooses the arrival module without opening the reader.

The compact Map button deliberately opens a drawer, not an always-visible map overlay. Drawer includes the supplied original numbered DYDD route image and explicit river100/bridge250/station600/Journey3200/Expedition4400-foot datum. The relief image is source artwork, not a newly traced interactive topographic model. Trail X/8 and a green saved-lesson-completion bar stay visible. Escape and drawer Close restore Map focus. Continue/lesson selection restores reader focus; module transitions focus the arrival; Close restores Continue focus.

Original media images and additional images render again where the existing reader places its media. The two existing CompanionAudioCard positions now use the expanded player. All actual lesson bodies, custom lesson renderers, reflections and report HTML remain in place.

## Artwork

Welcome reuses the parent's `/brand/trail-world/classroom.webp` and consumes the parent's `TrailClassroomWelcome` display-only first-name overlay (read-only profile GET). Seven new photoreal generated scenes were successfully produced using locally authenticated OpenAI gpt-image-2 through `openclaw infer image edit`; provider readiness and an actual edit were proved. No art-provider blocker remains.

Bridge was generated from `public/brand/adventure/relief-landscape.webp`, with river100/bridge250/station600/Journey3200/Expedition4400 geometry specified. The other six scenes use that bridge image as a world/style reference. These are **generated photoreal-style images, not photographs or exact surveyed renders**. They preserve the tropical valley, two ordered peaks, warm rock and timber vocabulary. The camera briefs match the source document's eight assignments. They are not a precise projection of the relief model; a literal landmark/route-registration pass remains distinct work if required.

The Field Kit contains the requested six DESIGN wood carvings rather than pasting the original carving photograph. All seven assets were inspected together as a contact sheet, and the bridge phone screenshot was inspected. Sources generated at approximately 1672×941 (check receipt files for each); delivered as same-resolution quality86 WebP rather than upscaled art. `generation-manifest.json` and six individual receipts retain revised provider prompts; `art-generator.py` records six follow-up prompts. The bridge prompt is recorded above and in the component/scene mapping. Source route image is resized WebP for the small drawer.

Subtle, localized dappled-light change is implemented within a stationary scene: no whole-raster furniture/terrain motion. Reduced-motion disables it. This is not a claim of individually masked leaves, moving river water, or live smoke.

## Checks

- `npm run typecheck`: one intermediate PASS after concurrent missing DesignPD helper was supplied by its owner. Later shared run failed in concurrent `app/courses/report/[trail]/page.tsx:18:62` (expected one argument, received two); final rerun was killed by the host before producing diagnostics. Initial run had unrelated missing `designpd-expedition` errors. No Journey TypeScript errors were reported.
- `node tests/journey-authored-content.cjs`: PASS (13 authored spreadsheet lessons, full text/focus/images, stable IDs/questions/audio).
- `node tests/journey-assessment-sources.cjs`: PASS (dual assessment snapshots and frozen original labels/IDs).
- `node tests/journey-four-sections-review-source.cjs`: PASS (40 review lessons, 27 CARE/10 Pathfinder/3 completion, 45 legacy key occurrences, 31 unchanged neighbors, all audio unchanged).
- `node tests/journey-expertise-pathfinder-source.cjs`: FAIL against a pre-existing unrelated welcome autosave-wording baseline. This worker did not edit outline/content files. The actual wording says changes save when completing/leaving; the older fixture expects automatically-as-you-work wording.
- Keyboard/media fixture: PASS native Map Escape focus restoration, live reduced-motion response, all eight scene files decoded in Chromium.
- Isolated real React/Chromium fixture: all eight stops at 1920/1280/768/390/320 widths; native Continue/Next/Close/Map clicks; first lesson on Continue, same-module Next remains reader, cross-module Next holds arrival, no horizontal overflow, zero JavaScript errors. Data/persistence/child teaching components are mocked; **not** an authenticated or full real-reader integration test. No learner HTTP calls are possible in this fixture.

Fixture commands from repository root:

```sh
node docs/journey-scenes-20261209/fixture-build.cjs
node docs/journey-scenes-20261209/fixture-server.cjs
node docs/journey-scenes-20261209/fixture-check.mjs
```

The server is local port3982. Output/screenshot directory: `tmp/journey-scene-fixture`. Parent should run the full shared build and authenticated read-only integrated route acceptance after all other course workers finish; global CSS and shared classroom integration belong to the parent. No hosted certification, learner save/reload test, or audio-playback network check is claimed here.
