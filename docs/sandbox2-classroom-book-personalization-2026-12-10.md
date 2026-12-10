# Sandbox2 classroom books — 2026-12-10

Authorized narrow follow-up to release21cff1a: five unique Discovery classroom book titles (DYDD Journey, DesignID, Spiritual Gifts, DesignPD, Fruitful Life 360), existing authentic colored class icon at the top right **of the leather cover**, centered integrated gold-thread title instead of the old compass. Original book shape, stitching, all classroom art and surroundings stay unchanged. Continue moves down only, still centered above bottom stitching. Reader Map text centered and existing green progress divider becomes gold, exactly bounded to header width.

## Implementation / preservation

`TrailClassroomWelcome` selects ten native-plane RGBA overlays (desktop/mobile) using the existing course label. Original 1672×941 and941×1672 scene files remain byte-identical. The overlays contain source-leather-only compass removal and shallow deboss/thread lettering plus unchanged-color Field Kit icons from `public/brand/tools/badge-icons`. No invented symbols, new book, scene regeneration, camera changes, new motion or curriculum changes. Gold divider clipping/insets match the existing header; placeholder pseudo-elements keep existing content layout while the Journey/DesignID progress rule meets the full header width. Map centering is reader-only. Continue anchor changes .30→.33desktop/.215→.245portrait in the existing native-plane positioning.

Regenerate: `python3 scripts/generate-classroom-book-covers.py`. Existing source-pixel supports and course/icon/title mapping are documented in that script. No source asset overwritten.

## Release / verification

Sandbox2only branch `sandbox2/immersive-forest-2026-11-24`, pinned project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`; use ONLY `node scripts/deploy-sandbox2.mjs` after commit/push. No production/Sandbox1/owner project changes.

Checks: optimized webpack build; separate types; whitespace; native all-five desktop/tablet/phone Continue→reader, Map open/Escape, loaded original images, cover/icon/title mapping, zero page overflow, source-plane geometry, centered Map glyph, exact full-width clipped divider, lamps/reduced motion. Existing native navigation/save failure/retry fixtures run in isolation; no real learner writes. `verify-sandbox2-book-personalization.mjs` captures overlay-on/off still frames in the same scene for pixel-difference proof. All original brand/curriculum/ranger/lighting files checked byte-for-byte against21cff1a. Protected three projects'24aliases/domains/production identities snapshot/readback and no task SHA deployed outside Sandbox2.

Local preview requires exact `VERCEL_PROJECT_ID=prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` plus documented production-host identity. Missing project identity correctly redirects unsigned requests; no auth workaround is needed. Chromium touch emulation is not physical iOS testing. The older `course-progress-review-readonly.cjs` unit harness currently calls Next `headers()` outside request scope; this unrelated harness limitation is reported separately from native read-only verification and unchanged learner logic.

Final release identity and actual screenshots: workspace `outputs/sandbox2-course-books-20261210/HANDOFF.md` and `release.json`.
