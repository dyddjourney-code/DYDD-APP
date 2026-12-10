# Journey review — December 10, 2026 — Sandbox2 only

User authorization: Telegram 25013, “go for it”, following review 25004.
Original sanitized messageId `8dba6c24-0dc1-46e5-8506-b38be0a0a0a1` belongs to session `2533a17b-faa7-4d9f-80f3-80516fab759a` (it is not a transcript ID). Anchored history caps the source message at 4,000 characters; exact-message search snippets recovered and UUID-confirmed the remaining eight Desire images through the final heart-lake URL. No image URL was guessed and no raw transcript was read.

## Scope and stable mappings

- Existing separate Journey Map uses `TrailContourMap trail="journey"`; in-reader Course Outline remains only the module/section/lesson accordion. No duplicate topo in Outline.
- Resources `welcome-and-orientation-course-resources-5` adds a direct Amazon **book** link in a new tab with noopener/noreferrer. The existing approved author page `https://www.amazon.com/author/john-willoughby` exposes `/Discover-Your-Divine-Design-Biblical/dp/B0GJ733WX2`; that exact existing product returned HTTP200 with John Willoughby, ISBN9798994625903, Amazon Books title. Workbook ASIN B0GJKC5ZTT is deliberately not used. No Gear page.
- Assessment `identity-assessment-time-designid` opens `/courses/arrival/designid?from=journey`, retaining original desktop/phone Discovery Classroom artwork and exact original DesignID book projection. Start assessment opens the original assessment desk iframe directly. Existing results do not redirect this Journey entry away from the requested classroom. Other trail arrivals retain their existing behavior. Assessment retake policy and submission/scoring unchanged.
- Subsequent lessons require authenticated saved completed scored DesignID evidence (see `journey-designid-gate-sandbox2.md`). Existing completed reports count. Earlier lessons/progress rows unchanged. Direct query, stored position, outline, Next, API legacy-complete and niche-declaration bypasses are blocked. Owner/demo review remains read-only and does not manufacture evidence.
- Lens `identity-the-designid-lens-what-is-in-the-report-19` uses the existing round-specific saved report projection. Four named rows include exact saved points and capacity bands. Inline SVG matches report clockwise reflection order, palette, 58% cutout, and white dividers. No chart-service dependency or score recalculation. Missing data remains explicit. CARE/scoring/reflections unchanged.
- `content/journey/dec10-review-images.json` contains all20 exact source URLs, stable slugs, local images, sizes, SHA256. All20 originals are stored byte-exact under `public/images/journey-dec10/`. Twelve Story + eight Desire; no neighboring lesson media or source scene art modified. Journey reader uses the established8pxsoftened module-scene treatment behind standard paper.
- Paul's `story-pauls-testimony-38` splits the existing five movements into First/Second/Third/Fourth/Fifth heading+paragraph sections. All authored prose, Scripture, CARE, prayers and stable response keys retained.

## Checks

Pure tests (no live writes):

- `node tests/journey-designid-gate.cjs`
- `node tests/journey-designid-gate-route.cjs`
- `node tests/journey-designid-gate-client.cjs`
- `node tests/journey-dec10-snapshot.cjs`
- `node tests/journey-dec10-source.cjs`
- `node tests/journey-dual-result-snapshots.cjs`

Build: `npm run build -- --webpack`; separate `npm run typecheck`.
Browser: `JOURNEY_BASE=http://localhost:3158 JOURNEY_OUT=<output> node scripts/verify-journey-dec10-review.mjs`; repeat with canonical Sandbox2. Genuine owner SSR saved report reads, browser progress/reflection APIs and every non-GET/HEAD isolated; assessment iframe uses inert HTML. No real learner writes, assessment submissions, email or PDF generation.

Historical November source suite's “all31 neighbors unchanged” baseline is not the current Dec10 baseline and includes now-authorized Resources/assessment wording; new exact-source contract compares this correction's actual26f2aabbaseline and verifies all20imagehashes and alloriginalPaulprose/CARE.

Release only with `scripts/deploy-sandbox2.mjs`; exact project, branch, SHA and alias guard. Canonical `https://dydd-online-school-sandbox-2.vercel.app`. No production deployment or database/schema changes authorized.

Local release-candidate acceptance: 49 image/viewport cases passed at1920/1280/768/390/320 (all20images at1280/390). Eleven final critical desktop/phone checks passed, including both maps, direct Amazon book, genuine owner SSR saved ring, authentic classroom/native Start, missing-score legacy/direct/stored-position/Outline/Next, completed-report revisit and read-only owner Next. Six focused contracts passed;139routeoptimizedbuild/typecheck passed. Earlier browser failure exposed sharp Journey backdrop, corrected; another over-specific harness expected exact assessment fallback but observed safe Welcome, so it now asserts “not later than the gate” and explicitly opens the assessment before checking Next. No real progress/reflection saves or assessment submissions.

Visual followup: initial canonical60checks passed, but actual footer screenshots exposed a forest-theme dark background overriding the new classroom callout while reader text stayed dark. The new step now uses a scoped reader section instead of the trailhead-theme card; its heading/explanation and result-check control are readable on the actual paper. Contrast regression measures the effective ancestor background (transparent layers are not black). Corrected optimized139build, final11criticalchecks and2explicitdesktop/phonefooterchecks passed; both footer JPGs personally inspected before followup release. No content/image/scoring changes in this localized closure.
