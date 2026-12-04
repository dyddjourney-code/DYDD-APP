# Camp Circles plateau artwork

New generated, realistic illustrated / photoreal-looking artwork, not photography.
Approved visual references inspected: original `environments/fireside.webp`, current
`adventure/realistic-ranger-traced-connectors-20261202.webp`, Waypoints overlook,
and newest Live Fireside clearing. The original Fireside was supplied to local
OpenClaw image edit, requested `openai/gpt-image-2`, OAuth Codex Responses transport
(provider reports `gpt-6-astra`). Initial new landscape refined for an elevated
plateau, then the exact refined scene supplied for a coherent portrait composition.
Exact four prompts are preserved alongside this file; runtime generation receipts
and native PNGs are in `outputs/camp-circles/`.

Delivered landscape is native 1672×941 and portrait 1024×1536. The provider ignored
requested 3840×2160 native landscape size; no claim of native 4K or added detail.
Delivery WebPs preserve native dimensions. A final portrait edit shrinks/repositions the hut and benches within the central narrow-phone safe area; source canopy, fire, terrain and river remain coherent. Original reference artwork is untouched.

Ground-level sunlit forest plateau overlooks a right-to-left river, on the opposite
bank/perspective from the older twilight Fireside scene. The rocky vegetated bank
suggests the requested roughly twenty-foot elevation; it is an illustration, not a
surveyed site. A closed weathered equipment hut is at the right, with coiled rope
and canvas equipment; central stone fire ring, two plain log benches and random
fallen logs. No people, generated signage, headings or UI in the artwork.

## Local motion

Rebuild with `python3 scripts/camp-circles-atmosphere.py`. Individual terminal leaf
alpha cutouts have static nearest-surrounding repairs to prevent doubled source
edges; source fire alpha flickers, small translucent smoke puffs rise and drift
left. Water texture drifts only right-to-left behind a fixed conservative inner-water
RGBA-alpha mask on a stationary parent; only the child texture transform/opacity
animate, with opacity zero at each reset hiding wrap. Banks, rocks, hut, seats, logs, trunks,
ground and sky never animate. All continuous animations disable under live system
reduced-motion preference. CSS/2.5D atmospheric effects, not a physical simulation.
