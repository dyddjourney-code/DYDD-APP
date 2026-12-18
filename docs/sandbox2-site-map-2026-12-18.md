# DYDD Site Map popup — Sandbox2 only

Authorized target: `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`, canonical https://dydd-online-school-sandbox-2.vercel.app. Release exclusively with `node scripts/deploy-sandbox2.mjs`; never deploy original sandbox/production/owner project.

The existing support footers now put **Site Map** immediately after **Terms of Service**. A native modal dialog presents the approved architectural artwork, with horizontal/vertical scrolling at readable scale instead of shrinking phone labels. Native Escape, a visible Close button, focus containment/return, keyboard-operable SVG anchors, review-aware navigation and touch scrolling are included. The modal is portaled to body so footer typography cannot damage SVG label geometry or contrast. Client host/environment gate hides this entry outside Sandbox2/local sandbox.

Source artwork: `docs/artwork/dydd-site-map-approved.svg`, preserving the approved December 17 building layout. `python3 scripts/build-site-map.py` generates `components/site-map-art.json`, `public/brand/dydd-site-map.svg` and review files. All 64 non-text geometric primitives remain attribute-identical; the title is corrected to **DYDD Site Map**. Grouped destination lines retain original typography/baselines/separators but each destination is a separate link.

Navigation mapping:

- Ranger Desk → `/base-camp?scene=desk`; Ask the Ranger → same room with `ask=ranger`, opening its established question board.
- Ranger Station → `scene=station`; Discovery Map/map table → `scene=relief`; Welcome → `scene=camp`.
- Discovery Center → `scene=classroom`; Explore trails → same room with `book=open` (existing course book).
- DYDD Journey → `/journey`; DesignID → `/designid`; Spiritual Gifts → `/spiritual-gifts?channel=app`; Fruitful Life 360 → `/fruitlife360`; DesignPD → `/designpd`. Existing access/login requirements remain intact.
- Field Notes → `scene=fieldnotes`; Field Kit → `scene=fieldkit`.
- Outfitter → `/outfitter`; Memory by Design → `/outfitter/scripture-memory`; DYDD Books → existing John Willoughby Amazon author page (new tab).
- Bible Plans, CARE, Testimonies, Resources, Capacity Planning → `/outfitter?tool=bible-plans|care|testimonies|resources|capacity`, opening each existing preparation dialog. These are not newly implemented products.
- Upper Floor Chapel/stairs → `scene=chapel`; Created/Lost/Found → same room `wall=left` with matching hash; Workmanship/Peace/Doubts → `wall=right` with matching hash, showing the actual named window.
- Fireside → `scene=fireside`; Live Fireside → `/live`; Camp Circles → `/camp-circle`; Waypoints → `scene=waypoints`.

The previously approved room-entry restriction is retained: the Outfitter entrance within the environment appears only in Ranger Station, not Ranger Desk or Discovery Center. Global sitemap navigation is intentionally available wherever an existing support footer appears.

No auth/access policy, scoring, database, learner state, emails, billing, or integrations changed. Browser QA aborts mutations. Existing preparation/media placeholders and assessment login gates are explicitly not bypassed. Verification uses native headless Chromium mouse/touch emulation, not physical iOS Safari.
