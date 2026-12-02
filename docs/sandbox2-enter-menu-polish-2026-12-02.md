# Sandbox2 entrance and approved menu polish

Target only `sandbox2/immersive-forest-2026-11-24`, exact Sandbox2 project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` and canonical https://dydd-online-school-sandbox-2.vercel.app/base-camp .

The Phase1 implementation plan and Phase2 navigation runbook require four top-level peers: Profile, Base Camp, Ranger Station, Fireside. The later no-login scene review added a guest filter (`authenticated || href.startsWith('/base-camp')`) that accidentally reduced this approved menu to two entries. Remove that display filter only. Both existing protected destinations remain real routes with their normal server/middleware learner-auth gates; no protected data is included in the public scene. No Profile/Fireside interiors are invented, and no identity or cookie is synthesized. Anonymous scene review still requires no login.

The entrance was registered at (74%,61.5%), on cobblestones below the steps. Its center is now (73.8%,54.4%) of the unchanged 1672×941 source art, approximately pixel (1234,512), at the building staircase. Desktop/mobile share that same image-space anchor and camera transform. Enter uses 26px desktop / 24px phone lettering, at least 140×56px native target, and the exact Station hotspot translucent green/border/blur recipe. Hover and visible keyboard focus remain supported. Sign coordinates, source imagery, welcome content and all scene behavior remain unchanged.

Verification: optimized Webpack build, sequential typecheck, scene-review isolation and learner-auth boundary fixtures; fresh anonymous native Chromium desktop/phone/narrow/tablet/landscape matrix including actual Enter hit ownership, normalized image-space bounds, menu labels/mobile Escape, real scenes/book/FAQ/pan and protected-route/API denial. Emulated Chromium touch, not physical Safari. GET-only browser QA, no account/data/email/billing writes. All public asset bytes and protected projects/aliases must match pre-release state.

Release exclusively through `node scripts/deploy-sandbox2.mjs` after scoped commit/push. Exact release and hosted evidence: workspace `outputs/dydd-sandbox2-2026-12-02/enter-menu-polish/HANDOFF.md`.

Next planned work is deferred Phase5 Trails book/order/permit/trail facts, then Phase6 personal Field Kit journal and Phase7 same-building FAQ scene. These are not implemented by this polish and require the parent's next phase authorization; later Profile/Fireside interiors remain Phase8.
