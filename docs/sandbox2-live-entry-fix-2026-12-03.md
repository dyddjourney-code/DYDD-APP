# Sandbox2 Live Fireside entry regression

The public Sandbox2 art-review visitor can explore Fireside and Waypoints inside
`/base-camp?scene=...` without a learner session. Both Live Fireside links correctly
pointed at `/live`, but learner middleware redirected every anonymous `/live`
request to `/base-camp?next=%2Flive`. This reproduced with a real native Fireside
link click on the hosted f32153a release. The earlier clearing acceptance harness
explicitly expected this anonymous redirect and then installed learner cookies
before checking the links, masking the actual public-review journey.

The fix permits exactly `/live` on the existing Sandbox2 public-scene predicate:
sandbox environment, correct project ID, exact stable Sandbox2 host (or existing
local-development allowance). The pure host predicate is shared between layout
and middleware. No other learner routes, production hosts, APIs, authentication,
Fireside hub, original functions, or artwork have changed. Public hub GET already
returns only public inventory and an anonymous actor; registration, history,
member content, and owner actions retain their existing authorization.

Regression checks:

- `node tests/sandbox2-live-entry.cjs`: public clearing scope, other hosts/projects,
  production environment and protected learner pages; real-user path preserved.
- Existing scene-review, learner-arrival, environment-isolation, public metadata,
  reflection fixtures, production build and TypeScript.
- `outputs/live-entry-fix/qa.mjs`: no cookies initially; desktop/phone native
  Fireside and map CTA, direct URL, reload, open/close real hub, anonymous API actor,
  protected profile/owner/course routes; then genuine authenticated direct entry.
  Non-GET/HEAD/OPTIONS requests are blocked and recorded. No customer writes.

Detailed before/after receipts and screenshots: `outputs/live-entry-fix/`.
Deployment is explicitly Sandbox2 only via `scripts/deploy-sandbox2.mjs`.
