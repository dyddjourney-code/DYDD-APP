# The Outfitter — Sandbox2 implementation, December 15, 2026

Actual app routes: `/outfitter` and `/outfitter/scripture-memory`. Both fail closed with the existing Sandbox2 scene-host/environment gate. The existing main navigation exposes The Outfitter only when that same Sandbox2 scene-review gate passes. Legacy `/gear` and Field Notes data/handlers remain byte-identical to starting commit `255c54283c9b3c5dc116db7c03b7db57c2158ea9`.

Room: new original procedural SVG timber-room illustration, **not photography or generated realistic artwork**; twelve numbered physical bays, mountain window, card worktable, lamp and storage trunk. Existing approved scene art is unchanged. SVG source is the reproducible geometry/art source (`public/scenes/outfitter/room.svg`). Phone uses a readable cropped illustration with two large separate room controls and an accessible two-column shelf inventory. Desktop uses scene-positioned worktable/trunk controls. Native trunk dialog supports Escape/focus containment/return focus. No new map landmark or existing camp artwork was altered.

Two connected destinations, Scripture Memory and existing Field Notes; ten noninteractive unstocked bays clearly say no tool exists yet. Add later destinations through the `bays` catalog in `components/outfitter-room.tsx`; do not make future tools appear functional.

Memory: React client component, isolated browser storage namespace `dydd-outfitter-memory-v1`; two public-domain-US KJV samples, topic/subtopic/reference and reverse-text card, random/recent/all/last-four learned filters, custom card form and persisted custom/learned state, punctuation/case-tolerant word edit comparison. No speech capture, reminders, scheduling, group sharing, provider integration, account or server-side writes. Storage failure and empty kit states are explicit. Existing prototype remains untouched.

Verification: `node scripts/verify-outfitter-room.cjs` runs native Puppeteer/Chromium input at 1440, 844×390 landscape, 390, 320 widths, room controls, native dialog Escape, actual route navigation, light-input contrast, dialog return focus, custom create/reload, learned persistence, review filters and exact-word feedback. `OUTFITTER_ORIGIN` changes the target for hosted QA; all non-GET/HEAD/OPTIONS requests are blocked. Output/screenshots: `outputs/outfitter-room-20261215/`. `node scripts/verify-outfitter-preservation.cjs` compares 1,999 existing tracked files byte-for-byte to the exact starting commit (only forest navigation is intentionally excluded). `node tests/environment-isolation.cjs` passes.

The older `verify-sandbox2-field-notes-preservation.cjs` compares to a stale December-10 commit and fails on seven already-committed changes predating this task. Its baseline was not weakened or modified. Exact task-start preservation passes instead.

Build sequentially, not concurrently with `next dev`: this Next version can corrupt `.next/dev/types/validator.ts` if both run together. Stop dev, archive generated dev/types directory and rebuild. No source TS configuration changes required.

Only guarded `node scripts/deploy-sandbox2.mjs` may deploy after push; it verifies project/branch/remote SHA, exact Sandbox2 alias and protected original sandbox/production/owner deployment identities. Never run `deploy-sandbox.mjs` for this work.
