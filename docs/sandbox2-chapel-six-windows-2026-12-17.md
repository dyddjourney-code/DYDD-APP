# Six-window chapel — existing Sandbox2 only

## Scope and source

John approved the corrected Creation master and original chapel architecture/cross, but rejected five old-glass placeholders. This implementation completes all six topics with individually generated, detailed leaded/rippled jewel-glass illustrations in the same visual family. It adds working source-registered frontal views, a pottery prayer bowl, and non-delivering placeholders. No stories, audio/video or prayer submission backend is included.

The original `public/brand/chapel/chapel-scene.png` remains byte-exact (`fea8679f55b690f101df08c6723fbfce5db31d982b838a91925ccf0b2a1823ac`). It is never overwritten. `chapel-complete.webp` is a derivative: only six traced glass apertures and the front-right bowl support differ from the original lossless source. The bowl fully occludes the small original book and rests on the same log. Original cross, architecture, mountain views and furniture remain unchanged outside the authorized masks.

## Ordering and narrative

- Left, entrance toward cross: **Created**, **Lost**, **Found**.
- Right, entrance toward cross: **Doubts**, **Peace**, **Workmanship**.
- Facing the right wall directly naturally reads **Workmanship**, **Peace**, **Doubts** left-to-right.
- Subjects: creation; shepherd carrying the lost sheep; father embracing the kneeling prodigal son; Thomas with risen Jesus and his wounded palm; Jesus calming the storm in the disciples' boat; Ephesians 2:8–10 grace, Christ's pierced hands, artisan hands shaping a vessel and the path of good works.

All six rectangular masters live under `public/brand/chapel/source/masters/`. The identical masters are fitted to the original room and the corresponding front-on windows; no topic is regenerated for another viewpoint. Frontal architecture is the previously approved source-referenced generated interpretation, not an exact photographic camera rectification. Original room is 1672×941; frontal walls are 1536×1024. Native masters are 400×1200 (approved Created) and 724×2172 (other five); output hints did not create 4K detail.

`python3 scripts/render-chapel-windows.py` reproducibly rebuilds the three runtime WebPs and lossless QA composites. The renderer replaces each complete opening cap-to-sill, retaining only traced opaque foreground leaves/lanterns, rather than stacking art over old stained-glass margins. `outputs/chapel-six-windows-20261217/art-preservation.json` records the master hashes, masks, original hash, dimensions and exact-zero changes outside the authorized support on lossless room/wall composites. WebP compression is intentionally not claimed pixel-exact.

## Interaction contract

- `/base-camp?scene=chapel` is the room; `&wall=left` / `&wall=right` are direct-linkable front-on scenes.
- Discreet room arrows open each frontal scene. Phones retain native horizontal room/window exploration and always-visible navigation arrows in the room.
- Each front-on window has exactly its title and a triangle play control. No wall/cross direction labels, technical subtitles or study text.
- Back to chapel, browser Back/Forward, reload and original chapel entry/return destinations work.
- A small triangle beneath the original cross and **Prayer Requests** beneath the pottery bowl open placeholders.
- Window/cross/prayer buttons open a native accessible “Coming soon.” dialog. Escape, Close, modal keyboard containment and opener focus restoration work. No media, forms, network writes, notifications, account mutations or prayer storage are wired.
- Existing scene gates and Ranger/Desk/Discovery Center/Fireside chapel markers are preserved. All other destinations, learner access and backend behavior are unchanged.

## Release boundary

Only the established checkout `projects/dydd-sandbox2`, branch `sandbox2/immersive-forest-2026-11-24`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, canonical `dydd-online-school-sandbox-2.vercel.app`. Deploy exclusively using `node scripts/deploy-sandbox2.mjs` after the exact tested commit is pushed. Original Sandbox1, production DYDD, private owner console and DPG project targets/all aliases are independently baselined and rechecked. No database/auth/cron/email/provider configuration is changed.

## Verification evidence

Run optimized build and typecheck; `node scripts/verify-chapel-six-windows.cjs` locally and with `CHAPEL_ORIGIN=https://dydd-online-school-sandbox-2.vercel.app`; scene-host, genuine-auth, admin, Passport and reflection catalog fixtures. Native Chromium mouse/touch inputs cover desktop1440×1000, phone390×844, narrow320×844 and landscape844×390, all six placeholders, prayer/cross placeholders, keyboard focus/Escape, navigation/history/reload/entry-return, exact HTTP asset hashes and blocked non-read requests. The scope is Chromium emulation, not physical Safari certification. Inspect all six enlarged aperture fits, full room/frontal scenes, bowl crop and actual desktop/phone screenshots before delivery.

Deployment receipt, hosted screenshots, exact alias/SHA proof and protected-target verification are retained in `outputs/chapel-six-windows-20261217/` and the parent handoff. Runtime originals and unrelated tracked files are compared against the pre-change baseline; pre-existing untracked work is preserved.
