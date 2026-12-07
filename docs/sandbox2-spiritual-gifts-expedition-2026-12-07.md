# Spiritual Gifts immersive prototype — Sandbox2 only

Baseline:3f83f005c57caa65fc742c08b7ab399c158cf628. Authorized release project: prj_OIFpZrQcv3uqs14PEiBD1lVngXrH. Protected production, original sandbox, owner and their aliases are not release targets. Only scripts/deploy-sandbox2.mjs may release this change.

## Source and mapping

Read lib/courses/spiritual-gifts-service.ts in full before mapping. The six existing modules remain unchanged: Welcome and Orientation (Base Camp); Unpacking Your Report (Field Kit); Spiritual Gifts (jungle trail); Learned by Doing (clearing); Further Study (Camp Circles); What's Next (river outlook). Stop5 is not a new community module: its existing FAQ, Scripture/ministry-expression study and DYDD connection remain intact. The community lesson remains in module4, exactly as authored. No authored text, stable slug, reflection question/key, audio, scoring or completion record changed. The supplied annotated reference establishes six spatial stops and trail order, not permission to rename/restructure source lessons.

## Creative pass1 — spatial learning, not a map pasted over a course

Ground: make the six-place forest journey support the real beta curriculum. Assumptions challenged: each stop needs a new module; imagery must be full-screen; a map must be overhead; orientation requires an exterior building; campfire means community content; every visual change implies a new lesson. Baseline: six generic thumbnails above unchanged reader. Unsatisfying: a decorative slideshow with no sense of place.

Explode: (1) panoramic headers; (2) six photo cards; (3) illustrated tabs; (4) a ranger desk instead of exterior orientation; (5) learner-paced scenes instead of mandatory animations; (6) source-module names beside geographical names instead of replacing them; (7) Camp Circles as a Scripture-study pause rather than moving community teaching; (8) borrow expedition field-station preparation and museum interpretive labels; (9) borrow theater's changing scene with a stable readable stage; (10) invert an obstructive full-screen game into a quiet optional scene above the working lesson; (11) absurd leap: remove the big top hero entirely and let only the current place carry imagery.

Forge: retained11 + ranger room/FieldKit/scene-stage. Rejected game travel, new content, mandatory fly-through and animated furniture: they distract and imply unimplemented behavior. Chosen current-place treatment preserves the proven reader, authored modules and audio. It beats generic thumbnails by tying each real module to a purposeful physical setting. Risk: source-map crops have limited native detail; disclose derivatives rather than claiming new high-resolution scene generation.

## Creative pass2 — honest progress through contour-following terrain

Ground: replace hero/dots with compact meaningful progression. Assumptions challenged: visited=completed; current=first unfinished; owner review must unlock by faking completion; a route needs a huge map; green alone communicates state; clicking any module first lesson is safe. Baseline: six evenly spaced dots and percentage bar. Unsatisfying: generic, color-dependent, and potentially misleading.

Explode: (1) timeline; (2) tabs; (3) breadcrumb; (4) topographic elevation strip; (5) real all-lesson module completion instead of visited state; (6) explicit Review state rather than false completion; (7) loading/unavailable rather than transient false locks; (8) choose first incomplete visitable lesson instead of always first; (9) steal railway stopping diagrams and trail waymarks; (10) steal contour-line terrain relief and compress it into a small ribbon; (11) invert a dot-only legend into text status and numbered tactile targets; (12) absurd leap: every stop can be open for author review while all completion markers remain untouched.

Forge: combine contour ribbon + real checklist aggregate + existing server-authorized review. Rejected independent progress state/localStorage completions, unlocking by position, or new DB flags. Hard constraint: only useCourseProgress.canVisit/done controls permissions/state; request failures never imply progress. Each stop names current/completed/ready/review/locked/loading/unavailable in text and aria; native disabled buttons protect locked stops. Completed requires every actual lesson done. The existing lesson controls alone write completion. Module changes use existing flush/save/navigation path and focus the selected lesson heading.

## Art provenance and geometry

Existing approved realistic generated scene art reused unchanged: Ranger Station classroom/maps/desks/gear, FieldKit window table, Camp Circles river plateau. New local WebP derivatives crop the approved1672×941 realistic-ranger-traced-connectors-20261202.webp at fractions: gifts(.60,.57,.82,.81), clearing(.48,.69,.71,.90), river(.25,.62,.53,.88). These are source-art derivatives, not photography or newly generated high-resolution scenes. No annotations/numbers from the user's reference were baked into artwork. No map image, geography/route, Ranger/TwoOaks/boat fix or existing asset is edited. Tracker contour path is a simplified learning ribbon (not a navigable geographical map) retaining the reference's ordered six stops.

## Isolation and verification

Server presentation flag requires existing Sandbox2 host/project/environment guard. It is never account authorization. No dependency added. Existing source catalog and scoring remain byte-identical. Build/typecheck/navigation/auth/card regressions and read-only native mouse/touch QA receipts accompany workspace handoff. Access work documented separately. Non-GET browser interception protects real progress/reflections/submissions during UI checks. Test fixture completion is not real account completion.

Reproduce derivatives: `python3 scripts/render-spiritual-gifts-scenes.py` (Pillow, existing local renderer dependency). Repeat non-delivering owner acceptance: `SG_BASE=https://dydd-online-school-sandbox-2.vercel.app node scripts/verify-spiritual-gifts-prototype.mjs`; it generates/verifies a provider login in-memory, never sends an email or stores a token, intercepts all browser mutations and preserves real completion data. Local acceptance runs the built app at3158 with the exact Sandbox2 VERCEL_PROJECT_ID environment, never a permissive localhost account grant.

Hosted established-entry check exposed a genuine embedded-journal navigation race: clicking Continue course before the iframe listener/hydration was ready could lose the normal room shell during the embedded transition. Embedded journal course links now explicitly target `_top`; standalone FieldKit links keep their existing target. This native browser fallback preserves the ordinary account cookies and works before JavaScript hydration. No report/download target is changed.
