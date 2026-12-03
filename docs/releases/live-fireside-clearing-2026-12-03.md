# Live Fireside clearing — Sandbox2 only

The Discovery Map fire clearing marker and the existing Fireside Live Fireside link both enter `/live`. The original `FiresideHub` remains unchanged: its real data, Gather live, Listen & watch, My gatherings, Workshops & inquiries, registration, history and authorization still belong to that component and its existing API. No new records, permissions, billing paths, or sample gatherings are introduced.

`LiveClearing` adds a sparse illustrated arrival and native dialog. Desktop card is 88vw × 89dvh; phone sheet leaves a narrow scene edge, keeps Close outside its internal scroll, and restores CTA focus. Closing retains the hub's actual tab/filter/calendar/draft state until navigation. Escape dismisses an inner hub detail first. Contact, Privacy and Terms remain in the overlay.

## Artwork provenance

Generated source-faithful illustration, not photography. Actual geographic reference: `public/brand/adventure/realistic-ranger-traced-connectors-20261202.webp`, especially the burning circular clearing on the right in front of Ranger Station. Camera is ground-level looking from the station's front corner toward this clearing, not a tent across the river. Golden afternoon, three benches behind a stone ring with near side open, ranger backpack, dry logs, tall dense jungle, no people.

Original generated sources are retained in `public/brand/live-clearing/clearing-source.png` (1672 × 941) and `portrait-source.png` (1024 × 1536). The provider ignored the 2K hint for the wide image; this is not described as a native 4K illustration. WebP derivatives are quality 93. Portrait is a source-referenced re-composition of the same clearing, not an unrelated mobile scene.

The actual source-fire cutout flickers locally. Six transparent smoke puffs rise and drift right with invisible loop boundaries; occasional embers also drift right. Two individually traced leaf tips per composition move independently at different rhythms, with tiny static repair pixels behind them. No terrain-sized masks, camera movement, moving trunks, benches, backpack or logs. Local warm firelight only. `prefers-reduced-motion` disables all automatic motion live. No sound asset was added.

Regenerate local foliage masks/source-fire layers: `python3 scripts/live-clearing-plants.py` and `python3 scripts/live-clearing-plants.py --portrait` from repo root. Original generated artwork is never overwritten. New CSS is isolated to the clearing.

## Verification

Production build + TypeScript, safe environment/course-access/reflection/book-metadata fixtures; read-only real Chromium desktop, phone, narrow and landscape inputs; real navigation from both entry points; four original hub sections and calendar; retained state, close/focus, live reduced motion; hosted normal-size motion frames and exact static-support pixel comparison. Browser QA aborts every non-GET/HEAD/OPTIONS request. No registration, inquiry or customer write is performed. Empty states reflect the actual API, not invented events.

Release identity, artifact paths, and post-deploy checks are in `outputs/live-clearing/HANDOFF.md` (worker output). Guarded release script pins the Sandbox2 project/branch, verifies stable alias and exact SHA, and checks protected projects; separate four-project alias/env snapshots include the owner-review project.
