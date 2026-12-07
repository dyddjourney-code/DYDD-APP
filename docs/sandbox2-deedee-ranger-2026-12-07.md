# Sandbox2 physical ranger desk — 2026-12-07

Scope: **only** existing Sandbox2 branch/project; no auth, database, email, payment or content changes. Original desk and all previous scene artwork remain byte-identical.

- `RangerPortrait` stays on the source image plane even during camera travel. Its matte traces the user-approved clean-hair Deedee source; no white color-key background and no generated replacement scene.
- The existing `RangerCounter` controls retain their real Map transition and Ask the Ranger label. Ask opens a native focus-contained dialog, physically registered to the approved rear display left of Deedee. Source-matched wood frame and short supports roll/slide together; reduced motion skips movement. The desktop backdrop does not blur out the station.
- Narrow screens use a lower reading-board close-up that leaves Deedee’s real face visible above it; short landscape reserves the right side for her. Questions remain beside the answer; independently scrollable copy keeps its real navigation clear. Pointer hover is disabled **only** for this unhosted FAQ so scrolling cannot silently switch answers. Keyboard focus still selects a question; copy is keyboard-scrollable. Escape/Close/Back restore the exact opener.
- All ten exact questions, answers and destinations remain in `components/ranger-desk.tsx`; no text is baked into the physical slate. Other hosted RangerDesk variants retain their prior behavior.
- `scripts/sandbox2-deedee-layers.py` reproduces the four scene layers from checked-in source crops and the reviewed alpha matte. Original approved source identifiers are in `content/artwork/deedee-ranger/sources.json`. Patrick Hand is self-hosted; its OFL license is beside these sources.

Verification: `npm run build -- --webpack`, `npm run typecheck`, existing safe source/access fixtures, then `node tests/sandbox2-ranger-counter.mjs`. Override `QA_BASE`, `QA_PREFIX`, `QA_OUT` for canonical hosted acceptance. The browser harness aborts non-read requests and uses native mouse/touch input to select every exact FAQ, follow every action on desktop/phone, verify Map, close/back/Escape/focus trap, native long-copy scrolling and live reduced motion at desktop/390/320/landscape sizes.

Release only with the existing guarded `node scripts/deploy-sandbox2.mjs`. Exact commit/alias/deployment, original-asset hashes, protected targets/aliases and actual hosted captures are recorded in workspace `outputs/sandbox2-deedee-ranger-2026-12-07/HANDOFF.md`.
