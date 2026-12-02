# Sandbox2 exact-source correction pass — December 2, 2026

Baseline `cd694920ecaabe1ab0ee021b148aae9da45bbaff`; branch `sandbox2/immersive-forest-2026-11-24`; authorized project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` and canonical https://dydd-online-school-sandbox-2.vercel.app only. Use `scripts/deploy-sandbox2.mjs`; never the other environment deployers.

## Routes and legend

Native-source 1% grids and actual 3× wheel-zoom captures informed trail tracing: shared Base Camp/Field Kit/bridge approach, blue four alternating left-slope bends, green established northwest switchback trail around the mountain’s back rather than the former cross-mountain shortcut. Orange is brighter without changing any stroke/dash spacing, and runs around the south/west edge of Camp Circles fire, stopping at the wooded edge. Red begins at the identical shared first point, follows the front path right to its end, makes the short left connector around the building, then turns right/north behind it. Purple river geometry/color and Start Here stay unchanged.

`realistic-ranger-traced-connectors-20261202.webp` is a NEW lossless derivative, not an overwrite: only narrow exposed cabin-side connector/northern-edge and summit-switchback strips use source-referenced generated dirt-path pixels. 6,201 changed source pixels; cabin roof excluded; every other source pixel untouched. Reproduce with `scripts/sandbox2-traced-connectors.py GENERATED_IMAGE docs/sandbox2-traced-connectors-20261202.json`. Generation receipt and source/edit/mask evidence live in workspace `outputs/dydd-sandbox2-2026-12-02/latest-corrections`. This distinction matters: these two little strips are newly painted continuation, not a claim they were present in the original artwork.

Expedition text now nearly meets the peak and extends across the darker background. Legend is a shaped translucent jade cartographic plate with etched contours, corner engraving, mountain crest, fine bronze rules and compass rose; real button functionality stays intact.

## Trails and Field Kit

Closed room cover is a narrowly composited TRAILS derivative (`scripts/sandbox2-trails-cover.py`); original remains unchanged. Open book has a single Explore trails heading, thin tabs, paper-page actions and Previous/Next-only bottom paging. Outer reader never scrolls; desktop leaves and phone paper content can scroll without hiding paging. Canonical trail order/content/prices/access remain unchanged.

Field Kit entry is beyond the foreground book at the plant/map-wall junction, moving forward/slightly left toward the back corner. `fieldkit-window-corner.webp` retains the original registered side waterfall/window and table details with a nearby flat back wall, front windows and terminating bookshelves; source-referenced generated alternate view, not photography. See `scripts/sandbox2-fieldkit-corner.py`.

Signed-out journal renders five browsable collection sections, tabs and Previous/Next with honest unloaded report/reflection/download states. It never mounts the personal route or invents results. Genuine identities still use the exact existing protected `/field-kit?journal=1` route and original actions. Middleware, server data loaders, auth, business rules, scoring and curriculum are not modified.

## Verification / evidence

Release SHA, deploy identity, hosted desktop/phone screenshots, complete actual-page interaction matrix, native-wheel route zooms, waterfall frame motion, authorization denials and protected-target/alias readback are recorded in workspace `outputs/dydd-sandbox2-2026-12-02/latest-corrections/HANDOFF.md`. All 249 baseline public assets remain byte-identical. Chromium phone tests are emulation, not physical Safari certification; no customer saves, payments or email exercised. Parent owns Telegram delivery.
