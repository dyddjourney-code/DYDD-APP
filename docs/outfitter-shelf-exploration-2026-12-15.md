# Outfitter shelf exploration — December 15, 2026

Scope: existing Sandbox2 canonical host only, based on approved `159a9a2` room. No other project, app data, authorization, Scripture logic or Field Notes behavior changes.

## Experience

- App/menu/page name is **Outfitter**. Arrival has only one in-scene action: **Explore Shelves**.
- A short approach into the same twelve-cubby timber cabinet retains beams, room edges, lamp and table context. Native close detail is 1672×941 (image provider ignored 4K hints; no claim of native 4K). Original desktop/portrait artwork is retained untouched in source; arrival desktop uses a source-faithful stocked derivative, phone retains approved portrait camera.
- Four upper-row plaques: **Memory by Design** → existing Scripture Memory; **Reflections** → existing Field Notes; **DYDD Books** → existing approved Amazon author destination, new tab; **Chapel** → existing Chapel scene.
- Exact approved Ephesians 2:10 NIV text is crisp accessible HTML on a physical cream card. Worn composition spines say 2023/2025. The existing cream journal receives a decorative DYDD Reflection Journal inscription, not a fabricated published product cover.
- Actual approved DYDD book and workbook covers are downsampled derivatives of `public/brand/dydd-book-cover.webp` and `public/brand/sandbox2-workbook-cover.webp`. Covers are not regenerated.
- Eight other cubbies are scenery only: compass/map, binoculars, blanket, rope, enamel mug/flask, canvas/gloves, boots, pinecones/stone/wooden bird. No fake tools or links.
- Explicit step back, Escape from all shelf controls, focus return, native touch scrolling, mouse drag, arrow-key panning, optional bounded zoom, and live reduced-motion preference.

## Art sources and geometry

Source-referenced image editing preserved the approved full-room composition. Close detail references the stocked-room crop `(80,100,1130,691)`; native detail was independently rendered from this crop, not merely enlarged. Four plaque centers are registered at 15%,32%,48%,61% of the close plane, upper shelf beam y33.8%. Exact card/date/cover text is HTML rather than generated lettering.

Generation prompts/receipts, actual screenshots and complete QA evidence live in repository `outputs/outfitter-shelves-20261215/` (untracked evidence), with parent delivery copy under workspace `outputs/dydd-outfitter-shelves-2026-12-15/`.

## Genuine destinations

- `/outfitter/scripture-memory`
- `/base-camp?scene=fieldnotes`
- `/base-camp?scene=chapel`
- `https://www.amazon.com/author/john-willoughby`

Fresh author-page GET returned HTTP200, redirected to the John Willoughby store (`B0GJ7696ST`), with actual author title and Discover Your Divine Design books in its content. Direct individual-book URL in existing curriculum returned503 during independent probe; the room therefore reuses the proven existing author destination rather than inventing a store route. Chapel and Field Notes retain their existing public-art-review/authenticated-record access boundaries. Anonymous scene exploration never grants personal writing access.

## Focused acceptance

Optimized Webpack build/typecheck; native desktop/phone/narrow/landscape shelf navigation; one action on arrival, twelve cubbies, four genuine destinations, real one-finger pan, keyboard entry/pan/Escape/focus return, zoom, live reduced motion; actual existing Chapel/Field Notes content and new-tab Amazon destination; unchanged Scripture flip/exact-word feedback/custom browser persistence/learned-review behavior. QA blocks non-read requests. Preservation fixture compares all unrelated baseline tracked files and separately asserts Scripture source differs only in the requested eyebrow name.

Release uses **only** `scripts/deploy-sandbox2.mjs` after push to established Sandbox2 branch. Four protected DYDD/DPG projects and all37aliases are snapshotted/read back independently.

Limits: realistic AI illustration, not photography; emulated Chromium touch, not physical Safari certification; existing Scripture remains browser-local. No customer record or email writes.
