# Sandbox2 no-login artwork review

Supersedes the sign-in arrival requirement for Sandbox2 scene review only.
Canonical entry: https://dydd-online-school-sandbox-2.vercel.app/base-camp

The root layout grants a separate presentation-only `sceneReviewEnabled` flag on the exact Sandbox2 canonical host in sandbox configuration (and local non-Vercel QA). If Vercel exposes its project ID it must match Sandbox2. No identity/persona, cookies, entitlements or learner state are created. The arrival endpoint continues to report guest for anonymous browsers. The scene's prop is explicitly called `sceneAccess`, not authentication.

Anonymous visitors can enter the station, inspect the discovery map, desk FAQ, discovery center and existing course book. The four approved header destinations remain visible; Profile and Fireside retain normal learner sign-in. See `sandbox2-enter-menu-polish-2026-12-02.md` for the subsequent navigation correction. Course links, profile, Passport and all protected learner routes/APIs still require genuine authentication through unchanged middleware and server guards. Public book props remain metadata only, without lesson bodies. Existing sign/artwork/animation corrections are unchanged byte-for-byte.

No provider, email, account, database, environment settings or other projects changed. Later interiors/books development remains paused.

Verification: Webpack production build and sequential typecheck; host/project isolation fixture; genuine learner middleware/projection regression; account authorization; book metadata; course origin/prerequisite and Passport fixtures. Fresh browser QA uses no session or review cookie and forbids non-GET application traffic while exploring desktop and phone scenes; hosted proof and deployment receipt live in workspace outputs/dydd-sandbox2-2026-12-02/no-login-scene/.
