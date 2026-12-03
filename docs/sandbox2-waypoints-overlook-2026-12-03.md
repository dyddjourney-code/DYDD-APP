# Sandbox2 Waypoints hillside overlook

Scope: `dydd-online-school-sandbox-2.vercel.app`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`. Deploy only with `node scripts/deploy-sandbox2.mjs`. Protected original sandbox, production, private owner console and Sandbox2 owner review projects/aliases must not move.

## Presentation

Fireside's existing Waypoints link invokes the scene owner's source-registered uphill camera, then the existing ghost/dissolve arrival. The relief map's actual Waypoints destination uses the same scene callback, zooming at the registered hillside marker (16.8%,49.1%). Direct review URL: `/base-camp?scene=waypoints`. Native source-plane panning remains available on phone/portrait screens. A single Open Waypoints action opens a bounded native dialog. Close/Escape/Back return to the overlook; Forward and direct `book=open` restore the reading state.

The anonymous Sandbox2 presentation-only scene boundary remains separate from learner authentication. Signed-out artwork reviewers see a clear ordinary sign-in invitation inside the book; no persona, entitlement or public content bypass was introduced. The sign-in return is the actual Waypoints scene/book. Authorized direct `/waypoints` also opens the overlook, with its original server-rendered library as the book's content. `lane=fruitlife` retains its original standalone lane.

## Actual existing content, not a replacement system

Scene book embeds same-origin `/waypoints?view=book`. This is the existing server route, with the same middleware, membership guard, saved primary personalization, release selection and subscription-state lookup. `view=book` removes only repeated surrounding site chrome. Existing WaypointExplorer is byte-exact: full body/Scripture/attribution/reflection, current/previous, similar topics, archive, category/search, subscribe and unsubscribe keep their original state and API endpoints. Friday 08:00 Eastern/DST scheduling, cron, release data and database code are unchanged. No test subscriptions or customer messages are sent during QA.

Paper styles are locally scoped to this library; body text is dark 16px on sufficiently opaque warm paper, with translucent surrounding book edges and visible landscape. Phone layout prioritizes content/44px controls, with the book nearly filling its viewport but leaving a visible edge. Native dialog traps focus; explicit Close/Escape restore opener focus, including Escape from same-origin iframe content.

## Artwork and motion

Generated source-style illustrated broadleaf foothill scene: three-sided roofed shelter/bench, cold ash/charcoal rock ring, tawny grasses, onward path and distant forested rocky peak. No active fire, arches, decorative pillars or snow/high-alpine geography. See `waypoints-overlook-art/PROVENANCE.md` and original prompt. Provider returned native 1672×941 despite 4K request; delivered 3840×2160 is an upsampled derivative, not native 4K detail.

Seven feathered source-pixel golden-grass layers use the same 7.8s wind curve with sequential left-to-right phase delays. The canopy is another feathered source crop. Rebuild alpha crops with `python3 scripts/waypoints-atmosphere.py` (Pillow only). Original foundation stays static. Two restrained slow cloud layers use an image-space skyline clip; the lower one is occluded by the peak. Only transform/opacity animate. Reduced-motion disables all ten atmospheric animations and camera movement. These are 2.5D source-pixel effects, not physically simulated foliage/clouds.

## Verification

Evidence under repository `outputs/waypoints-overlook/`: exact baseline asset/content/API hashes, build/typecheck, existing authorization/scene/book/scripture/content fixtures, native Chromium desktop/390/320/landscape, actual entry and map callbacks, real learner reading/archive/search/category/current/previous and subscription UI inspection without submitting, rendered motion/reduced-motion, screenshots and deployment isolation receipt. Browser phone testing is emulated Chromium, not physical Safari certification. Existing historical content fixture uses the current starting baseline `WAYPOINT_BASELINE_REF=6e91e8e` because its default older baseline predates an already-approved FruitLife360 naming change; content is byte-exact to the task's starting commit.
