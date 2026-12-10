# Sandbox2 course scene refinements — 2026-12-10

Baseline: `3f579ae853526539ac19d2015f26edf369bcd420`. Sandbox2 branch/project only; existing `scripts/deploy-sandbox2.mjs` is the release gate.

## Presentation changes

- The three shared hut Field Kits (Journey, Spiritual Gifts, DesignPD) use all four traced leather corners, not an assumed parallelogram. Their heading/icon/title/existing full learner name remain centered together. On phones, longer titles and full learner names wrap inside the visible cover rather than shifting off the physical centre. The fourth Field Kit, Fruitful Life's original open report, has a centered right-cover hierarchy and four-corner source registration. DesignID's separate river report remains unchanged.
- Spiritual Gifts jungle and practice books use individually traced interior quadrilaterals, keeping text on the original left/right paper planes. No foundation scene image is repainted or replaced.
- All scene-only Previous/Next controls are removed. Reader Previous/Next remains. Course Maps use authored module titles; DesignID groups its nine river locations under its three actual modules.
- Arrival scenes are bounded cameras, not lesson scroll containers. The existing crop-aware drag/keyboard-button camera covers Gifts jungle, clearing, reflection fire and river, and disappears when there is nothing to pan. Reading remains scrollable.
- Jungle ants have small segmented bodies, legs and staggered scurrying paths. Source-extracted hanging vines have narrow source-pixel repairs and subtle sway. Reflection fire adds rising/fading smoke and small embers. All additions respect reduced motion.
- Different Approaches renders every original body block exactly once in its original order. Intro text/image form one group; the original larger Scripture chart is aligned beside Ministry Expressions, stacking on phones.
- The river book has only `Holy Bible`, centered on its original brown leather, with subdued stitched/aged gold lettering.
- Final completion copy and Continue are centered below the completed box for all courses. Both completed action and Continue lead to the existing `/base-camp?scene=station` destination, not the desk or a generic course list.

## Protections

Ranger Desk and all original assets remain byte-identical to baseline. No auth/profile/full-name resolver, API, curriculum source, schema, progress gate or learner record changes. Native QA intercepts progress/reflection reads and every browser mutation; existing authenticated profile reads are separately labeled. Test records are in-memory responses, not learner writes.

## Verification and evidence

Optimized 139-route webpack build and TypeScript; isolated native save-failure/retry and five-width full Fruitful navigation fixtures; responsive real-route scene/book/map/pan/ending checks; actual animation frame-state/reduced-motion checks; independent source/preservation review. Hosted native verification and canonical SHA/project/alias plus protected-project complete alias/domain readback are required after deployment.

Evidence: `/home/openclaw/.openclaw/workspace/outputs/sandbox2-gifts-refinements-20261210/`.
Physical iOS/Safari is not certified by Chromium mouse/touch emulation. No real live-save claim is made.
