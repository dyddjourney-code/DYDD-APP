# DYDD Site Map popup — Sandbox2 only

Authorized target: `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`, canonical https://dydd-online-school-sandbox-2.vercel.app. Release exclusively with `node scripts/deploy-sandbox2.mjs`; never deploy original sandbox/production/owner project.

The existing support footers now put **Site Map** immediately after **Terms of Service**. A native modal dialog presents the approved architectural artwork, initially showing the complete approved 4:3 image at the largest contain-fit scale in the available viewport. Optional − / + zoom and Fit map controls retain native horizontal/vertical touch panning after zoom; each reopen resets to the complete map. A ResizeObserver refits after viewport/orientation changes. Native Escape, a visible Close button, focus containment/return, keyboard-operable SVG anchors, review-aware navigation and touch scrolling are included. The modal is portaled to body so footer typography cannot damage SVG label geometry or contrast. Client host/environment gate hides this entry outside Sandbox2/local sandbox.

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

## Verified release

Application commit `11bd6c04a1782efa0332b07aab34412bf82f14c4`, deployment `dpl_4cAqARtPW2rJpq4ZhyRdpF8HgiEv`, exact canonical Sandbox2 alias. Build142routes/typecheck/access-boundary fixtures PASS; local86popup/navigation/touch/keyboard cases +15room-entry +2nestedLivecases PASS. All9otherprojectproductiontargets/58aliases unchanged; application SHA absent from other project recent deployments; four original hosted scene assets and linked SVG match repository bytes. Hosted acceptance artifacts and final handoff: workspace `outputs/sitemap-popup-20261218/`.

Local reproduction: build/start with `VERCEL_PROJECT_ID=prj_OIFpZrQcv3uqs14PEiBD1lVngXrH NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF=atemrshtshxoqnuevvqu` to exercise the existing anonymous curriculum review policy; do not alter middleware gates to accommodate an incomplete QA environment. Run `node tests/sandbox2-site-map.cjs`, `node tests/sandbox2-site-map-nested.cjs`, `node tests/sandbox2-site-map-room-entry.cjs`; repeat with `MAP_QA_BASE=https://dydd-online-school-sandbox-2.vercel.app`. Use the configured hosted-browser proxy. Verify external links by the exact URL handed to a genuinely created browser tab; distinguish third-party page settlement from first-party navigation because proxy authentication can stall the external tab.

Hosted final86popup/navigation cases +15station-entry +2nestedLive cases PASS, including all38titles with native desktop clicks/390phone taps, plus320/844keyboard checks and actual phone one-finger scrolling;0JSerrors/noapplication404/500. ExternalAmazonlink exact URL and actual new-tabcreation verified; third-party content settlement through the authenticated proxy is not certified.

## December 18 mobile initial-fit correction

Removed the forced 1300px mobile minimum. The popup uses the actual remaining viewport below its header/zoom toolbar; image dimensions are min(available width, available height × 4/3), preserving artwork without crop. Zoom is visitor-initiated (1–6×). Artwork, all 38 destination URLs, environment gates, and station-only Outfitter entrance are unchanged. Reproduction: `node tests/sandbox2-site-map-fit.cjs` (or set MAP_QA_BASE to the canonical alias). Tests assert all four image edges and maximal contain scale at 320×740,390×844,844×390,1440×900; native initial-scale destination tap/click, zoom, phone pan, Fit map, reopen, and live portrait/landscape changes. Screenshots/receipts: workspace outputs/sitemap-fit-20261218.
