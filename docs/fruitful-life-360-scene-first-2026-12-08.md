# Fruitful Life 360 — scene-first teaching, Sandbox2 only

Extends the approved Spiritual Gifts held-arrival pattern to the existing Fruitful course, not a new curriculum or assessment.

## Course contract

The authoritative `lib/courses/fruitlife-360-formation.ts` remains unchanged: five modules / nineteen lessons with existing slugs, body, questions and audio. Module 1 Welcome and Orientation uses the exact shared `/brand/spiritual-gifts-mobile/scene-1.webp` classroom. Unpacking Your Report uses the approved Field Kit clearing; Fruits of the Spirit uses the fruit grove (all nine fruits are lessons, not modules); Real Application uses the low practice shelf; What's Next returns to an outward view from the Ranger Station porch.

The approved map is an east-bank dry-land circuit with gentle rises/falls, returning to the same station. Its contour values are illustrative art-direction elevations, not a surveyed claim. No new crossing, summit, time range or numbered decorative stops. Native dialog Map opens terrain directly; scroll the terrain horizontally on narrow screens, then use the five exact titled module targets below it. Current/ready/locked/completed state comes from the existing checklist, never painted artwork.

## Interaction

`transition → arrival → reader → arrival`: arrival holds until Start. Close returns to the place. Cross-module Next/Previous/menu/map and restored routes enter a held arrival; within-module lessons retain the reader. Escape returns Map focus. Scene controls and CSS reuse the approved shared presentation; no new dependencies. This presentation is enabled only by existing exact Sandbox2 host/environment guard.

## Preservation

No auth, pricing, enrollment, report eligibility, scoring, observer, report/PDF/email, badge, progress API, reflection API, canonical curriculum or learner rows changed. Fruitful retains its existing **whole-course** assessment prerequisite, distinct from Spiritual Gifts' pre-assessment introduction allowance. Existing project-scoped owner teaching review remains review, not completion. The client respects existing sequential checklist availability. No migration or data backfill.

`FruitfulLifeResults` displays existing server-built latest saved-report insights and the established native assessment/report entry; it does not derive new scores, invent personalized outcomes or claim observer completion. A missing report in an authorized owner teaching preview is labeled missing.

## Artwork and verification

`render-fruitful-life-scenes.py` encodes the five approved actual sources as full native-dimension quality94 WebP derivatives without repainting, enlarging or modifying shared classroom. Provenance/source/output hashes are in `fruitful-life-360-art-provenance-2026-12-08.json`. Original approved sources live in workspace `outputs/fruitful-life-360-mockups-2026-12-08`.

Run `node scripts/verify-fruitful-life-immersive.mjs`, with `FL_BASE=https://dydd-online-school-sandbox-2.vercel.app` for hosted acceptance. Defaults to local3158. Use existing Sandbox2 environment flags as documented for Spiritual Gifts. The native Chromium harness uses an ordinary confirmed owner QA session, cached privately for local/hosted reuse. No user is created, no email is sent, and no auth configuration/roles are changed. It uses actual saved-report server reads and a direct read-only saved checklist. **All progress GETs are intercepted** because the existing Fruitful progress GET synchronizes badges; synthetic sequential/completion fixtures are labeled. All non-GET/HEAD/OPTIONS requests are intercepted and never sent. No real completions/reflections/assessment submissions. Ordinary authentication may update session/login metadata, not learner records.

Owner record checksum before/after: `node scripts/verify-fruitful-life-records.mjs before|after`. Deploy only with `scripts/deploy-sandbox2.mjs` after commit/push. Full evidence and exact deployment receipt are in workspace `outputs/fruitful-life-360-implementation-2026-12-08`.
