# Sandbox2 perceptible continuous ambience and compact trail legend

Deploy ONLY existing `dydd-online-school-sandbox-2`, project
`prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, maintained branch
`sandbox2/immersive-forest-2026-11-24`, using `scripts/deploy-sandbox2.mjs`.
Verified current local/remote baseline `52e7c4a`; do not infer the deployed commit
from older runbooks. Original Sandbox, production, owner consoles are protected.

## Actual causes and presentation-only corrections

- Scene headings were still drawn on Station/Classroom/Desk/Map. All scene h1s
  now use one explicit clipped 1px style. Their text, aria-labelledby and arrival
  focus remain; equivalent direct environmental-route h1 and room-dialog h2
  overlays are likewise clipped while retaining accessible names. Course/body
  headings, descriptions and every control remain unchanged. Existing top route
  buttons/destination controls still name places.
- Existing masked waterfall traveled only6.2 source pixels/2.6s over its identical
  still foundation. Three phase-offset copies now descend24 source pixels/2.8s,
  with transparent wraps overlapped by the other phases. Stationary mask excludes
  surrounding terrain. Water is source texture, not synthetic streaks or stripes.
- Existing vine tip shifted <1 source pixel, and that vine was outside the phone
  crop. Existing original vines/leaves now use slow8.4–9.6s gentle loops, plus a
  narrow alpha trace of the ORIGINAL hanging vine at1011/3/30/309, visible on phone.
  No tree, roof or image foundation moves. The original artwork remains untouched.
- Camp had only broad dim halos; three painted artificial-light regions were not
  registered (inner lamp, noticeboard lamp, warm upper window). All eight now have
  feathered exact-source glass crops. The existing12 interior glass crops remain.
- Callback-scheduled random light segments could be nearly identical and left
  a scheduling gap. Each fixture/glass now owns one independently phased native
  infinite track of49 bounded intensity targets; adjacent random targets have
  minimum separation. There is no React per-frame state or onfinish dependency.
  Mounted ambience no longer pauses during camera travel or book viewing.
- Reduced-motion intentionally displays the unchanged still illustration with
  steady source-backed light. All native effects cancel, CSS nature effects stop,
  moving water overlays hide; returning to normal motion starts exactly one track
  per fixture. Camera/selection reduced-motion behavior remains intact.
- Relief labels/dots are slightly larger and selected trails have a clearly
  visible colored glow, including the dimmest phase. Unselected trails stay off.
  A compact lower-left Trail lights disclosure opens five44px clickable entries.
  Each calls the SAME existing selection/native-information-popup handler, without
  changing zoom or route geometry. Closing/Escape returns focus to its legend
  trigger. Legend is a sibling outside the gesture viewport; Map guide is retained.
  Native320px QA found the enlarged Field Kit label covering Trailheads dot;
  only that label is shifted up11px at<=360px. Actual hosted visual review then
  caught name-to-name crowding missed by center-hit tests; three phone text-only
  offsets now separate Journey/Gifts and the cabin/river names. Verify zero label
  rectangle overlaps at320/390 in normal AND fullscreen; all landmarks unchanged.

`python3 scripts/sandbox2-ambient-patches.py` verifies all nine new source-only
patches; `--write` regenerates them. Existing interior patches still verify with
`scripts/sandbox2-lamp-patches.py`. All235 original tracked public assets remain
byte-identical. Course content, assessment scoring, auth, payments, customer data,
URLs, destination definitions, trail geometry and camera/navigation are untouched.

## Verification / evidence

Evidence folder in the agent workspace:
`outputs/dydd-sandbox2-motion-map-2026-12-02/`. HANDOFF records final commit,
READY deployment, hosted native-input, source-pixel motion proof and limits.
Build with `NODE_ENV=production npm run build -- --webpack`, then `npm run typecheck`.
Use ONLY safe source/mock fixtures designpd-course-access, environment-isolation,
journey-authored-content, reflection-current-activities, sandbox-review-auth-boundary,
sandbox2-book-metadata. Do not run broad write-capable integration fixtures.

Native browser QA blocks all methods except GET/HEAD/OPTIONS. Verify all scene
headings, actual rendered waterfall/vine/foliage/glass changes across intervals,
all lights including late/map-return samples, camera/book continuity, reduced
cancellation/restart, all13 name/dot targets, all5 legend entries, native popup
focus, drag/wheel/pinch/reset/fullscreen/fallback and genuine destination content.
Chromium mobile emulation is not physical Safari certification. An actual sampled
motion artifact is secondary to the live page, not synthesized/interpolated video.

## Broader agenda — planning only, not implemented by this release

Organize Base Camp / Ranger Station / Learning Center; Trailheads; Field Kit
artifact station right of desk; course visual styling while preserving every
content/function/scoring path; account/signup arrival and a profile/payment/
passport hub. No broader navigation/account/payment changes are bundled here.
