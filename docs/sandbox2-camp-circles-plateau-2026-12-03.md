# Sandbox2 Camp Circles river plateau

User-authorized Sandbox2-only scene at `/camp-circle`.
Project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, stable alias
`https://dydd-online-school-sandbox-2.vercel.app`, existing Sandbox2 branch.
Deploy only through `node scripts/deploy-sandbox2.mjs` after pushing the tested SHA.

## Real routes and functionality retained

The shared `/camp-circle` route layout mounts presentation-only
`CampCirclesClearing` for the exact root and nested `/camp-circle/` routes.
ForestNavigation omits only its redundant destination wrapper for these routes.
Keeping the scene inside the route layout also prevents an initial overview-copy
flash through the existing AppChrome Suspense fallback. The original route children are rendered
unchanged inside a large native modal, not a rebuilt demo, iframe or static copy.
Root arrival contains only a subtle transparent `Open Camp Circles` button; global
existing navigation remains. No headings, description, return links or other scene
controls. On `/camp-circle/my-circles` and `/camp-circle/invitation`, the overlay
auto-opens, including direct entry/reload. Original query/hash tokens and links
are retained. Close/Escape return focus to the scene action and preserve mounted
workspace state; nested capacity dialogs own Escape first. The outer presentation
wrapper also contains initial Shift+Tab from the legacy inner dialog container,
without changing the original workspace implementation.

The actual overview keeps its full published introduction, formats, preparation,
Field Guide preview, privacy, FAQs, prices and Start/My Circles links. Redundant
old banner illustration is hidden only inside the overlay; the page's real text
is retained. Warm reading styles are scoped to the overlay and fix inherited
forest text/form contrast. No other scene's CSS/motion/art is changed.

Authenticated original workspace retains original API behavior, real saved Circles,
leader/participant roles, calendar, preparation, Field Guide, messages, explicit
sharing consent, Couples saved DesignID/Spiritual Gifts, Class Callouts, invitations,
CSV preview, Cohort approval, transfer, lifecycle and purchases. External account,
Journey, owner and billing links remain genuine navigation, not fake controls.
No customer writes, purchases, invites or notifications are performed during QA.

The existing map's Camp Circles destination and existing Fireside link already
point to `/camp-circle`; the map's CTA now says `Open Camp Circles`. Main menu
Fireside still leads through the original Fireside scene to its Circle link.
All other menu entries and destinations remain unchanged.

## Public artwork boundary

Middleware allows exactly `/camp-circle` on the same strict Sandbox2 public-scene
host/project/environment predicate as `/live`. Nested workspace/invitation routes,
APIs, accounts, owner and course routes remain protected; no broad prefix exception.
No new persona, entitlements, auth session, data grants or review-token bypass.
All original Circle implementation/API modules and other approved assets remain
byte-exact against the recorded starting baseline.

Artwork/motion provenance: `camp-circles-plateau-art/PROVENANCE.md`.
Evidence and final hosted release identity: `outputs/camp-circles/HANDOFF.md` and
`QA-RECEIPT.json` (created at release). Phone input tests are Chromium touch
emulation, not physical Safari certification. Existing safe access/permission
fixtures plus build/types are run; mutation operations are not end-to-end exercised.

## Read-only QA coverage limit

The authorized learner fixture has no saved Circles. Hosted acceptance exercises
the real empty workspace and original four-stage planner, genuine name and meeting
schedule controls, and close/reopen retention of an unsaved browser-only draft.
It does not create a customer Circle or submit invites/consent/purchases. Existing
mocked operation/Field Guide/subscription/curriculum fixtures cover protected
contracts; a focused synthetic nested-dialog keyboard fixture supplements the
real UI test for the inherited capacity-container Shift+Tab edge.
