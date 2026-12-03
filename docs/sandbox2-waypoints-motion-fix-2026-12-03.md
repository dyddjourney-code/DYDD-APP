# Sandbox2 Waypoints visible breeze and seamless daylight

Scope: Sandbox2 only, `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` / `dydd-online-school-sandbox-2.vercel.app`. Starting commit `de700347759bd5a5e65bdd6ea23638d6c3782376`. Release only through `scripts/deploy-sandbox2.mjs`.

## Diagnosis and changes

The prior atmospheric animations were running in normal-motion Chromium, but were perceptually weak: grass skew ranged −0.12° to 0.62°, canopy rotation −0.05° to 0.17°, and low-opacity clouds traveled only 55% of their own small width over 100–137 seconds. The phone crop excluded nearly all of the original top-left canopy. Device reduced-motion disabled every atmospheric layer, without a scene-local way to opt in.

- Grass now sways −0.8° to 1.9° over 6.4 seconds with seven staggered phases. Bases remain quieter through a low source-plane pivot.
- Left canopy sways −0.24° to 0.56° over eight seconds. A second feathered, color-keyed source-pixel layer covers the midground shrub and right tree, including foliage visible in the phone crop.
- Moving clouds use transparent painted cirrus extracted from the approved source, not opaque procedural bars. Two broader wisps travel 90% of their own width over 52/67 seconds. The existing peak-occlusion polygon remains, with a broad horizontal feather preventing hard side boundaries.
- Removed Waypoints' generic left/top dark shade (needed for headings in other scenes, unnecessary here). The approved illustration's continuous daylight is now unobscured; no foundation artwork repaint or replacement.
- A 44px Play/Pause breeze control is portaled outside the transformed artwork plane so it remains reachable on phones. Normal motion starts automatically; reduced-motion starts still. Explicit Play enables only the Waypoints atmospheric layers, not camera transitions or other scenes. Preference is local to this mounted scene, not persisted to an account or system setting.

Only Waypoints atmosphere, its source extraction script and a Waypoints-scoped shade rule changed. The original foundation image, reading/book code, WaypointExplorer, all content, search, subscription APIs, auth and other scenes remain unchanged. No subscriptions submitted.

## Evidence

Local and hosted evidence is under `outputs/waypoints-motion-fix/`: production build/typecheck; actual 16-frame desktop/phone screen captures at 400ms sampling; region pixel differences requiring an 8-level channel change; static cold ring check; pause, reduced-motion default and explicit opt-in verification; desktop/390/320/landscape entry, reading, archive, search/category, subscription-UI-only checks. GIFs are sampled browser screenshots, not a physical-device video. Release receipt verifies exact alias SHA and unchanged protected project/alias identities.

Limits: source-pixel 2.5D wind, not physical 3D foliage. Phone checks use Chromium touch emulation, not physical Safari. The original illustration and its existing native-resolution limitation are unchanged. Root cause of the specific user's no-motion device cannot be proven without their device settings, but both weak normal playback and system-reduced playback are addressed.
