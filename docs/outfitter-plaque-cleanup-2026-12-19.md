# Sandbox2 Outfitter plaque cleanup — 2026-12-19

Baseline `ccd3e9a48c1c9ff8b053f2615f9483605535d4f6`; Sandbox2 only.

All nine holders now use warm burnished bronze, fine horizontal material grain, recessed slotted fixings, restrained edge highlights and a shallow contact shadow. The engraved face and its two fixings share one element, so screws cannot drift independently of the plate. Face height/type scale in the room plane's image-space container, not fixed screen pixels. Transparent native 44px link/button targets remain.

Each rail was inspected against the actual 1672×941 source. Upper face centers: (256,295), (449,299), (609,303), (750,307), (875,310). Lower centers: (245,463), (465,456), (610,451), (750,446). The first lower holder ends before the lamp glass; the second starts after it. Each row follows its original timber angle. Earlier labels were too tall and below the rail; screenshot QA also caught positional translate being reset under reduced motion. Layout margins now anchor plates consistently without relying on motion transforms.

The new printed Gathering paper addition is removed from the scene by using the exact original `room-continuity.webp` directly. Its map booklet/compass, all other original room pixels, and Gathering Guide's working native link/tool remain. No source artwork is regenerated or edited; all `public/` files and Profile-only palette implementation remain byte-identical to baseline.

Native Chromium QA captures actual before/after 1440 desktop, 390 phone, 320 narrow phone and 844×390 landscape views, close cabinet details, phone panning and Gathering cubby. Checks include all five coming-soon dialogs/Escape/focus return, actual Gathering navigation, no document overflow, single-line face fit, 44px targets and identical reduced-motion alignment. Read-only interception blocks all non-GET/HEAD/OPTIONS requests. Phone checks are Chromium emulation, not physical Safari certification.

Evidence: `outputs/outfitter-cleanup-20261219/`; final deployment and hosted verification receipts are recorded in its HANDOFF.

Bounded gates: optimized production build, TypeScript, environment-isolation and maps-sandbox-access. An additional existing `sandbox2-real-owner-access.cjs` fixture fails before any assertion because its harness calls Next `headers()` outside a request scope; no production/auth code is changed to accommodate that unrelated fixture.
