# DesignID river arrivals — 2026-12-09

Local-only implementation. No commit, deployment or learner record changes authorized to this worker.

## Preserved curriculum and contracts

Three original modules, thirteen original stable lesson IDs; original authored HTML, images, audio, questions/answer keys and completion controls remain in `designid-course-navigator.tsx`. No scoring, assessment delivery, report resolver or persistence implementation changed. Only companion presentation changes: audio remains expanded. All selection, Next and Close paths still flush through the existing reflection session. No second progress store added; actual checklist determines ready/review/completed/locked state.

Nine arrival groups (intentional scene changes within module 2):

1. Classroom: `welcome-to-designid` (shared `/brand/trail-world/classroom.webp`, supplied by parent).
2. Launch, 400 ft: `biblical-foundation`, `saved-by-grace`, `on-purpose-for-purpose`.
3. Calm report overview, 360 ft: `what-is-in-the-report`.
4. First bend/category I, 320 ft: `your-design-profile`.
5. Category II beneath bridge, 250 ft: `reflection-capacity`.
6. Calm beyond bridge, 230 ft: `integrative-reflections`.
7. Side raft/Camp Circles on high right bank, 200 ft: `learning-and-contribution`.
8. Category IV over modest 1–2 m river drop, 160 ft: `shadow-reflections`.
9. Calm downstream, 100 ft: `beautiful-journey`, `exploring-the-dydd-ecosystem`, `call-to-arms`.

Scene arrival holds without automatic lesson opening. Continue opens the first real lesson represented by the stop. Next within a shared scene keeps reader open; a mapped scene boundary closes it. Close flushes and returns to the same place. Keyboard focus follows the real lesson heading or Continue button. Small round Map opens native modal drawer with original three-module/thirteen-lesson accordion, real progress/eligibility, nine-stop list and genuine Field Kit report destination `/field-kit#results-designid` (review query preserved). Reflection focus is extracted only from the already-authenticated/personalized welcome snapshot, never synthesized.

## Art and motion provenance

Eight newly generated photorealistic-style images, OpenAI `gpt-image-2`, actual native 1536×1024 pixels. Not photographs or upscaled originals. Same yellow expedition raft, emerald subtropical jungle/low limestone valley, morning light, bridge motif. Original representative cream report booklet cover is blank, not a fictitious learner report page. `contact-sheet.jpg` is review art only.

Source route image is the user's embedded DesignID image3 copied without modification from the document extraction. Classroom is shared and owned by parent.

Localized water motion uses actual bright water/foam pixels extracted from each original image, RGBA transparency and a separate stationary feathered alpha mask. Only glints drift 6–8 pixels; no terrain, banks, rocks, raft or whole landscape transforms. All artwork/masks share a bounded 3:2 image plane under aspect-cover rendering, keeping masks registered on phones. `render-water.py` documents safe image-space polygons and reproduces masks/textures. Motion stops under live reduced-motion media preferences. Asset compression is quality91 WebP, native dimensions preserved.

## Integration / verification

Read repository AGENTS, installed Next CSS guide, source-faithful-course-lessons and illustrated-map-experiences skills and supplied REVIEW/document-text before editing. `npm run typecheck` passed after implementation. Native local browser harness: `node docs/designid-river/verify-local.mjs`; starts against port3169. All non-read browser requests intercepted; checklist fixture grants owner review without completing lessons. Actual owner authentication is in-memory, no email delivery or tokens written. Native desktop mouse and emulated phone touch; not physical Safari certification.

Bundler note: default Turbopack cannot follow the repository's pre-existing external node_modules symlink. Use `NODE_ENV=development npm run dev -- --webpack --port 3169`. No Next config changes made by this worker. Parent owns global CSS and final full-build/hosted acceptance.

### Current verification receipt

Initial `npm run typecheck` passed. Local webpack rendered authenticated owner course. Native desktop classroom and launch held/Continue/focus/Close/overflow cases passed; overview arrival screenshot also captured. Full browser matrix was stopped to release resources during concurrent parent/sibling tsc and Chromium work (host swapping heavily), not reported as passed. Final small shared-welcome/cover/mobile-framing edits need parent coordinated full typecheck/build and full phone/desktop acceptance. Local QA server and own harness stopped; incidental next-env dev imports restored. No credentials are stored in QA outputs.
