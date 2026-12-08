# Spiritual Gifts: scene-first entry (Sandbox2 only)

The environment is the primary arrival surface, not a background for the course UI.

## Modes

`transition → arrival → reader → arrival`

- Every module-index change resets to transition, then held arrival. The brief420ms transition respects reduced motion. It never opens teaching automatically.
- Arrival fills the viewport with the approved sharp scene. Only discreet Field Kit back, Map and contextual Start controls are shown. No result panel, trail grid, course heading, lesson menu or progress bar covers it.
- Start explicitly opens the readable lesson surface. Close lesson returns to the same place. Reading intentionally prioritizes legibility over unobstructed artwork.
- Within-module lesson navigation can remain in reader. Cross-module Next, Previous, course menu and restored routes reset to arrival.
- Map opens a native dialog directly onto the approved topographic terrain, with horizontally scrollable detail on phones, followed by destinations, saved progress and real connected results. No terrain disclosure or time ranges. Escape restores focus to Map. Selecting a stop closes the dialog and returns to its environment.

## Approved places and art (unchanged)

1. Ranger Station / preparation classroom — scene-1.webp
2. Trail departure / Field Kit — scene-2.webp
3. Deep jungle — scene-3.webp
4. Sunlit practice clearing — scene-4.webp
5. Private reflection fire — scene-5.webp
6. River overlook — scene-6.webp

All images remain in `/brand/spiritual-gifts-mobile/`; descending terrain remains `/brand/spiritual-gifts-approved/descending-map.webp`. Authored lessons, stable slugs, assessment scoring, saved data and server gate are unchanged.

## Verification

`node scripts/verify-spiritual-gifts-scene-first.mjs` runs local native Chromium mouse/touch acceptance at320/390/430px and desktop1280px; it captures all six arrivals/readers, close/Start, actual owner saved-result recognition, all module-boundary Next landings, every authored lesson, missing-assessment route/menu/Next and reduced motion. It intercepts POSTs to avoid data mutation and uses an intercepted checklist GET for synthetic gate states.

Local preview must use the exact existing Sandbox2 identity for both build and start: `NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF=atemrshtshxoqnuevvqu VERCEL_PROJECT_ID=prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`. The local `.env.local` alone does not set these flags; omitting them disables the existing project-specific owner/result gate. Hosted acceptance uses `SG_BASE=https://dydd-online-school-sandbox-2.vercel.app`.

Focused server gate: `node tests/spiritual-gifts-assessment-gate.cjs` (memory only, no network). Release only through `scripts/deploy-sandbox2.mjs`, after commit/push; it verifies exact SHA, canonical alias and unchanged protected production targets.

## Direct terrain correction

`node scripts/verify-spiritual-gifts-direct-map.mjs` checks immediate Map image visibility and ordering (no details ancestor), native phone taps/desktop clicks, all destinations and Start/close, Escape focus, missing-assessment route/menu/Next, and reduced motion. Uses the existing authorized QA session and intercepted checklist fixtures, never submits learner writes. `SG_BASE` selects canonical hosted acceptance. Decorative stop numerals are removed; numeric contour elevations remain useful map information. `scripts/clean-spiritual-gifts-map-markers.py` records the source-faithful marker cleanup.
