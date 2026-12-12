# Chapel navigation — Sandbox2 only, December 12

John authorized release to the existing Sandbox2 project/alias for tomorrow's demonstration. Applied `illustrated-map-experiences`; inspected repository AGENTS, original artwork, approved mockups and guarded release script before implementation.

## Artwork and placement

- Chapel is the byte-exact original `outputs/chapel-scene-20261212/chapel-scene.png` (workspace master), SHA256 `fea8679f55b690f101df08c6723fbfce5db31d982b838a91925ccf0b2a1823ac`, copied to `public/brand/chapel/chapel-scene.png`. Original glass remains intact. Generated illustrative artwork, native 1672×941, not photography or 4K.
- Exact reusable transparent cross + Chapel prop from workspace `outputs/chapel-interactive-mockups-20261212/marker-reusable-transparent.png`, copied byte-for-byte to `public/brand/chapel/marker.png`. Uniform resizing only; matching brightness/contact-shadow CSS.
- Two prominent existing scenes: station post at source `(313,500)`, width34; counter's front timber between carved panels at `(844,741)`, width38. Complete prop, including plaque, fits within supporting timber. No source scene overwritten. Fit and actual-browser closeups are in release output.
- No proposed replacement windows, medallions, play buttons, audio/video, new animation or new light effect. Chapel and its entry/return are static. Existing scenes retain their original motion.

## Navigation contract

Existing scene callbacks remain unchanged: Base Camp→station; station→Discovery Map/desk/Discovery Center; desk→map/FAQ; Discovery Center→course book/Field Kit/Field Notes; Field Kit→journal; Fireside→Waypoints; Waypoints→book. Existing genuine-account links and gates are untouched.

A real button named **Enter Chapel** wraps the small image prop in station and desk, with an at-least44px transparent target and visible keyboard focus. It enters `/base-camp?scene=chapel` immediately. Chapel return goes to the entry scene; direct-link/reloaded chapel defaults to Ranger Station. Browser back restores prior scene. Desktop shows the complete original chapel, phone uses native horizontal pan to explore original details. Return remains visible on phones. No learner progress writes.

## Release guard / protected systems

Only `node scripts/deploy-sandbox2.mjs` may deploy. Target `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`, canonical `dydd-online-school-sandbox-2.vercel.app`. Existing original sandbox, production DYDD and private owner target IDs are protected and compared by the script. DPG and all unrelated projects/config/auth/database/source content remain untouched. The guard verifies pushed SHA, deployment metadata, project and exact canonical alias.

## Verification

Release evidence: `outputs/chapel-navigation-20261212/` (local untracked evidence, not required by runtime). Build/typecheck; scene-host isolation, genuine-auth/admin boundaries, Passport and reflection catalog checks. Real Chromium input at desktop1440, phone390, narrow320 and landscape844 tests both props, actual chapel content, original image dimensions, static entry, keyboard, return, browser back, direct-link/reload, phone touch pan and exact HTTP asset SHA. Non-read requests are blocked; no real learner writes. Hosted matrix is run against canonical alias after guard confirms exact commit.

Legacy fixture limitations found in unchanged harnesses: `course-scene-navigation-fixture.cjs` cannot resolve existing `.ts` hook (tries only `.tsx`); `sandbox2-book-metadata.cjs` lacks current Next request headers mock; `course-auth-origins.cjs` has obsolete login return-shape expectation; `course-card-origins.cjs` loader cannot import existing CSS module. These are not chapel runtime failures; no unrelated harness/product changes are bundled. Current build/types, access contracts and native browser verification provide scoped acceptance. Chromium phone checks are emulation, not physical Safari certification.
