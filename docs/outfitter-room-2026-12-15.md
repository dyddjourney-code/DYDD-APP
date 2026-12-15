# The Outfitter — immersive correction, December 15, 2026

Sandbox2 only: `/outfitter`, with the original `/outfitter/scripture-memory` practice route. Existing host/environment gates, menu, `/gear` Field Notes redirect, auth, data and browser-storage implementation are unchanged.

## Art direction

The first procedural SVG/page treatment did not match the app's approved realistic illustrations. It is replaced by original AI-generated, source-referenced environmental artwork using the existing `public/brand/environments/ranger.webp` as a style reference. Original Base Camp, Ranger Station and Fireside art is unchanged. The delivered room has realistic aged timber/stone/leather, alpine forest window, practical warm lamps, an oak card worktable and twelve physical timber storage niches (two rows of six). Ten quiet, unstocked niches are scenery, not placeholder cards or promised tools.

Native desktop source is **1672 × 941** (the provider did not honor the 2048 × 1152 hint), portrait source **1024 × 1536**. WebP derivatives total about 1.35 MB. This is generated realistic illustration, not photography and not procedural CSS/SVG geometry. Portrait is a deliberate same-room reframing/extension, not a stretched landscape image. Generation receipts and source PNGs are in `outputs/outfitter-immersive-20261215/`.

## Interaction

Full-bleed, viewport-bound artwork, no visible arrival heading/tagline/body wall, no inventory grid and no duplicate return navigation. Shared app chrome stays intact. Two subdued transparent, 44px-minimum contextual actions beneath actual tabletop objects open Scripture Memory and the real existing Field Notes. The h1 remains accessible but visually clipped. The `outfitterTools` catalog preserves twelve-tool capacity, ten null destinations; no fake future interactions.

A single aspect-correct image plane keeps art and actions registered. Narrow screens use portrait art. Native horizontal touch scrolling, mouse drag on scenery, and focused Left/Right arrows allow intentional bounded looking around; initial/resize camera centers. Links retain native keyboard focus. Small registered light patches breathe only inside hanging/table lamp supports, with static reduced-motion treatment. There is no UI playback toggle.

## Reproduce and verify

Use optimized `npm run build -- --webpack`, then `npm run start -- --port 3117`; do not run concurrent builds/dev servers. `node scripts/verify-outfitter-immersive.cjs` exercises four viewports, real contextual navigation, menu/Field Notes, and the unchanged Scripture flip/recall/custom-card/learned/review/persistence flows. `OUTFITTER_ORIGIN` can target hosted Sandbox2; proxy-adapted receipt harness is under outputs. All non-GET/HEAD/OPTIONS requests are blocked in QA. Separate native touch/keyboard-pan, responsive image decode, action bounds, reduced-motion and hosted image checks accompany screenshots.

`node scripts/verify-outfitter-immersive-preservation.cjs` compares 2,007 protected files byte-for-byte with exact pre-correction commit `f0856fa45213c03c3fe38fdab8386ef82156d6a3`; only this room component and its documentation are allowed existing-file edits. The Scripture component/shared stylesheet, original room SVG, all other app artwork, APIs/auth/data, and navigation are unchanged. `node tests/environment-isolation.cjs` checks gates.

Only pushed exact-branch commits deploy through `node scripts/deploy-sandbox2.mjs`; never `deploy-sandbox.mjs`. Snapshot/readback compares four protected DYDD/DPG project targets and all aliases. Hosted final handoff records exact SHA/deployment and actual screenshots.

Limits remain browser-only Scripture storage: no account sync, speech, reminders, groups or long-term scheduler. Phone QA is Chromium touch emulation, not physical Safari certification. Very large displays can exceed native desktop art resolution; no upscaling is claimed as added detail.
