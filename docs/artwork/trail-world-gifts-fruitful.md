# Gifts / Fruitful scene implementation — 2026-12-09

Local only. No commit, deploy, assessment submissions, learner writes, or shared navigator/app CSS edits by this owner.

Applied `illustrated-map-experiences`; read the complete extracted scene document and review in `outputs/journey-document-review-20261209` before implementation.

## Completed

- Gifts 2: new DESIGN Field Kit hut, literal carved DESIGN + Identity / Expertise / Story / Desire / Gifts / Niche, large stump table, elegant unlettered green report book. Live vector/DOM gold cover typography is registered to that actual cover.
- Gifts 5: new Camp Circles seated fire view, benches across the fire, river and bridge behind. Local animated smoke/spark paths only.
- Gifts 6: new realistic low river-bank viewpoint, foreground closed leather notebook, much closer to the water.
- Gifts 3 uses a native-resolution mild UnsharpMask derivative (`gifts-3.webp`), with unchanged composition and no generated replacement. Gifts 3/4 and Fruitful 2–5 originals are byte-for-byte retained. Scene-book content is vector/DOM, never baked/generated text. Books remain small natural props; keyboard/click activation opens a legible native-dialog counterpart.
- Fruitful 2: botanical facing page + green/gold aesthetic **report cover**, not a report-data table or report page. Optional actual learner name; no invented results.
- Fruitful 3: full supplied fruit list on the left page, “Against such things there is no law” on right, Galatians 5:22–23 reference, engraved trunk reference, three tiny bench ants.
- Fruitful 4: pen-drawn hill/cross on left, complete John 15:5 on right (wording agrees with the existing course’s John 15 passage).
- Fruitful 5: the supplied Galatians text/reference as journal entry, fruit beside book, localized cup steam. Responsive camera right-aligns this same approved porch source so the book/cup remain visible on phones.
- Gifts 4: both book pages reflect `selectedLessonTitle` and real body content; ladybug, butterflies, localized leaf/vine windows.
- Independently timed bounded leaf patches, ants, butterflies, steam and smoke. No animated terrain, whole-scene panning/sway, or furniture movement. Live CSS reduced-motion stops all detail animations.
- Both stops arrays use `/brand/trail-world/classroom.webp` for classroom (supplied by parent). CTA uses current authored module title; Gifts scene 3 exact exception `Start Spiritual Gifts Module`.

## Parent integration REQUIRED

No shared navigator edit is made by this owner. Mount **one** details component immediately beside the `.sg-scene-art` element (same parent), not inside the lower scene CTA section:

```tsx
import { TrailSceneDetails } from "@/components/trail-scene-details";

<TrailSceneDetails
  trail={fruitfulImmersive ? "fruitful" : "gifts"}
  moduleIndex={active.moduleIndex}
  moduleTitle={active.module.title}
  selectedLessonTitle={active.lesson.title}
  selectedLessonBody={active.lesson.body}
  hidden={workbookOpen || sceneView !== "arrival"}
  // learnerName={existingVerifiedFirstName} // optional, no new query/write needed
/>
```

Only mount for Fruitful/Gifts. Also pass `moduleTitle={active.module.title}` into `<Scene>` so its CTA always uses the canonical current title. Both Scene components remain backwards compatible without this optional prop.

The details module has a precisely scoped `:has(~ .layer[data-trail="fruitful"][data-stop="5"])` rule to right-anchor only the Fruitful porch background; the overlay has the identical right anchor. Thus `.sg-scene-art` and details must be siblings. All other source artwork stays centered/cover.

Other trail owners can reuse the **same component with their own traced geometry**, not an invented generic page position:

```tsx
artwork={{ source: "/brand/...", width: 1200, height: 675,
  cover: { transform: "matrix(a b c d e f)", width: 480, height: 600 }
  // or pages: [leftGeometry, rightGeometry]
}}
reportTitle="DesignPD"
```

`artwork` prevents borrowing Gifts geometry for different images. `learnerName` stays optional. The decorative names/text are not persisted anywhere. The component intentionally makes no report fetching, assessment, course-progress or learner mutation calls.

## Provenance / reproduction

- Generated via synchronous local `openclaw capability image edit`, OpenAI `gpt-image-2`. Actual outputs 1672×941; requested `2K` hint was reported ignored. These are generated photographic-style scenes, not photographs.
- Reproduction: `python3 scripts/generate-trail-world-art-gifts.py --scene 2` (or 5/6); rerendering is generative, not deterministic. Never run merely for QA because it consumes image generation and replaces the new derivative.
- Record-only: `python3 scripts/generate-trail-world-art-gifts.py --record-only` updates the dedicated provenance JSON without generation.
- Assets are genuine WebP, Pillow quality 94 / method 6. Exact prompts, hashes, source hashes and actual dimensions: `trail-world-gifts-fruitful-provenance.json`.
- Original approved scene hashes compared with `git show HEAD:path`: all six retained scene files match exactly.

## Verification

- `npm run typecheck`: passed after details/geometry implementation.
- Source-only read harness: `node scripts/verify-trail-world-art.cjs`, localhost 3993. No authenticated/course routes or learner API calls.
- Chromium static DOM rendering: all 9 edited/treatment scenes at 1200×800 and 390×844, 18 screenshots, each expected page count, correct full text, no mojibake; emulated reduced motion yielded zero animated SVG descendants.
- Screenshots / JSON: `/home/openclaw/.openclaw/workspace/outputs/trail-scene-detail-qa/`.
- Portrait porch right-anchor confirmed in Chromium (`backgroundPosition: 100% 50%`) with journal and cup visible.
- Desktop sheet visually inspected: scene props and text sit on actual pages; approved landscape retained.

## Limits for final integrated QA

The isolated harness renders React server markup only; it does not hydrate onClick handlers. Therefore native scene-book opening/closing/Escape/focus and selected-lesson changes still require actual hydrated route QA after parent integration. Likewise localized motion is implemented but not yet proven via timed hosted frames. No physical Safari certification or deployment claim.

The Camp Circles notebook is naturally at the far left in the new landscape composition and can crop out at narrow centered portrait cover; prioritize the fire/river/bridge rather than silently relocate the actual notebook. Fruitful porch addresses its own edge-prop crop with right anchoring. Review final integrated phones with map/results/CTA present.
