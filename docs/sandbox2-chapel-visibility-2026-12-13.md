# Chapel marker visibility — Sandbox2 only

Follow-up to chapel release `c3acea6176320609b2536c9da70c083ad6d95046`, explicitly authorized by John. Read repository runbook, prior navigation handoff and illustrated-map-experiences skill; inspected all four actual scene sources and original marker at native dimensions before editing.

## Fitted entries

All coordinates below are top-left source pixels in the existing 1672×941 scene plane, independent of viewport or phone pan. The marker is the original textured cross/plaque, subtly lightened with a solid pale-bronze silhouette rim and slightly brighter plaque. Original prop retained; derivative is reproducible with `python3 scripts/render-chapel-bronze.py` (Pillow). Trim is material contrast, not illumination or a glow.

| Scene | Mount `(x,y,width)` | Support |
|---|---|---|
| Ranger Station | `(302,337,40)` | Left post directly below its existing lantern; moved up from `(313,500,34)` |
| Ranger Desk | `(844,741,38)` and `(468,741,38)` | Original counter-front post and immediately adjacent matching post to its left; no carved-panel overlap |
| Discovery Center | `(1080,370,32)` | Existing forward-right timber between room and shelves |
| Main Fireside | `(458,355,32)` | Existing tree bark immediately below “BE STILL / PSALM 46:10”; inscription remains unobscured |

Five native buttons enter the existing original chapel immediately and return to their actual originating scene, including both desk props. Keyboard focus and at-least44px targets retained. Direct/reloaded chapel still defaults to Station, matching the prior contract.

## Preserved

Original chapel/glass, original marker, all scene background artwork, Ranger Welcome/manual video, existing nature/light motion, Map/course/Field Notes/Field Kit/Fireside navigation, auth/content/data untouched. No new lighting (including no undercounter light), animation, sound or play affordance. Dydi scene changes are limited to enabling the same marker in Discovery Center and Fireside.

## Verification and isolation

Only `node scripts/deploy-sandbox2.mjs`: existing Sandbox2 project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` / `dydd-online-school-sandbox-2.vercel.app`; guard verifies pushed commit, ready deployment and exact alias, and compares protected production/original-sandbox/owner target IDs. No other aliases or environment config modified.

Evidence and final release receipt: `outputs/chapel-visibility-20261213/HANDOFF.md`. Native Chromium matrix: 5 entries × desktop1440×1000, normal390×844, narrow320×844, landscape844×390; native mouse/touch hit ownership and phone horizontal pan, keyboard, correct original chapel and source return, browser Back/direct reload, no chapel animation. Existing Welcome playback/close/Escape/focus and Map navigation regression at all four sizes. Read-only interception blocks non-GET/HEAD/OPTIONS; no learner writes. Native scene/marker screenshots and crops reviewed at actual scale.

Limit: Chromium touch emulation, not physical Safari certification; existing unrelated legacy harness limitations remain as documented in the previous chapel handoff. Original art is generated illustration, not photography/4K.
