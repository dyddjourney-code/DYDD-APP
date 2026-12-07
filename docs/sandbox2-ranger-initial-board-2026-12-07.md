# Ranger first-open board registration — Sandbox2 only

Baseline `7aa5014187d622ff224c2406d8d83d29b73e2e4e` preserves the latest Two Oaks route and all previously approved art/copy. Authorized branch `sandbox2/immersive-forest-2026-11-24`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`; deploy only through `scripts/deploy-sandbox2.mjs`.

## Reproduction / cause

Cold refresh at `/base-camp?scene=station`, take Ranger Desk, then Ask the Ranger before scrolling the questions. On both local and hosted baseline, the top-layer native dialog kept the anchor measurement taken during the desk's 1.18× arrival animation. Settled anchor was 685.50×318.78px, but first dialog remained 808.89×376.16px, displaced left/up; the oversized bottom supports intruded into the relief-map foreground. A FAQ scroll ran the existing capture-phase scroll handler and corrected it immediately. `ResizeObserver` observes layout size, not visual CSS/WAAPI transforms, so did not refresh that initial measurement. Direct desk refresh was not independently failing in tested Chromium; the cold station-to-desk path reproduced the reported self-correction exactly.

## Minimal fix

`RangerCounter` remeasures in its layout effect on every opening, before `showModal`/first paint. While open (including its leaving animation), one cancellable animation-frame geometry subscription keeps the viewport-positioned dialog registered to its actual scene anchor during arrival transforms, native pan/scroll and responsive changes. CSS properties are written only if changed. No animation-frame subscription runs while closed. Existing resize/scroll listeners remain and all resources clean up on closing/unmount.

No CSS/layer offsets, support artwork, scene art, Bible, Deedee, map geometry/routes/Two Oaks, copy, destination links, footer, auth or account/data code changed.

## Acceptance / reproduction evidence

Workspace `outputs/ranger-chalkboard-initial-fix-2026-12-07` contains the native Puppeteer harness and JSON geometry receipts, cold hosted baseline reproduction, final local/hosted initial-open JPGs and HANDOFF. QA uses fresh cache-disabled Chromium pages and blocks every non-GET/HEAD/OPTIONS request before transport. Four viewports 1440×1000,390×844,320×844,844×390 exercise direct refresh, settled arrival, early opening during arrival and reduced motion. First-open measurements precede any FAQ scroll; image/font completion and question scrolling must not correct/move the board. All ten FAQ selections, answer End scroll, Escape/focus return, reopen and Back to desk are exercised. Phone touch is Chromium emulation, not physical Safari certification.

Build via `npm run build -- --webpack`, explicit `npm run typecheck`, and six inspected pure source/mock fixtures: environment-isolation, sandbox2-learner-arrival, basecamp-admin-boundary, reflection-export, reflection-catalog, sandbox2-book-metadata. Never substitute legacy live account/progress fixtures.
