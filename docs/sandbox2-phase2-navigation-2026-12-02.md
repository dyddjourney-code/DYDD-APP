# Sandbox 2 Phase 2 — navigation/location

Scope: exact branch `sandbox2/immersive-forest-2026-11-24`, Sandbox2 project only. No phases3–4 presentation changes.

- `ForestNavigation` owns one flat four-entry menu: Profile, Base Camp, Ranger Station, Fireside. A sticky Base Camp escape link remains outside the collapsed mobile menu. Selection closes the hamburger; Escape restores toggle focus; outside pointer closes it. The green six-button dock and competing scene menu are no longer mounted. Lesson bottom spacing retained.
- Existing scenes use allowlisted `scene=camp|station|desk|relief|classroom` and optional `book=open` in the current HQ URL. Existing query parameters and fragments survive scene changes. Browser Back/Forward restore the scene/book; native book close restores its opener. Fresh HQ defaults to camp. Base Camp's existing redirect now preserves requested query/hash.
- `/profile` reuses the **same HQ server component**, including original account/profile, purchases/billing/access, Passport and signout; no cloned data loader. Existing HQ profile/purchases/Passport hashes enter the route. Middleware and authentication are unchanged. Profile links retain explicit review context; genuine signed-in users use the original HQ guard. A new bare `/profile` URL without learner login or explicit review query does not restore a preview cookie by itself.
- Fireside keeps existing Live/Waypoints and explicitly exposes Camp Circles/My Circles formerly available through the dock. Existing map and Station objects still reach Trailheads/Field Kit/Discovery destinations.
- The book includes its own Base Camp link while its native modal makes the outer header inert. Full Profile/Fireside interiors remain phase8. Learning Center/Station room presentation remains for phase4; no premature rename or artwork edits.

## Verification

Production webpack build and isolated typecheck required. Read-only native Chromium harness saved outside checkout under `outputs/dydd-sandbox2-2026-12-02/phase2/qa.mjs`; all non-GET/HEAD/OPTIONS aborted. Tests cover exact menu/dock removal, 320/390/768/844/1440 layouts, native touch/click ownership, hamburger selection/Escape/outside, five scene deep links, refresh/Back/Forward, book refresh/close/focus, real Profile and Fireside destinations, legacy Passport, course query/hash persistence and unchanged Fruitful Life lane bypass. Screenshots are emulation, not physical Safari certification. No save, purchase, assessment submission, email or account mutation is tested/claimed.

Deploy only through `node scripts/deploy-sandbox2.mjs` after exact-branch push. Its guards verify SHA/project/alias and unchanged production targets of original Sandbox, public learner app and private owner console.

Local acceptance completed December2: production webpack build + `npm run typecheck` PASS; full five-viewport matrix PASS, zero JavaScript errors/zero non-safe requests observed. Fresh independent no-cookie Profile/course/lesson entries deny to login. All244 public-asset hashes identical to Phase1. Tested and fixed stale Station request after cross-route return, and native dialog focus interference from a closed hamburger's Escape listener. Book focus restoration now waits for its committed closed state. Hosted release evidence is recorded in the external Phase2 handoff.
