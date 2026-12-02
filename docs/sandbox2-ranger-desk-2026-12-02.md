# Sandbox2 Ranger Desk — December 2, 2026

## Recovered authorization and specifications

Current user authorized starting/building **Sandbox2 only**; baseline `373a767a3ea26bbf1f9242a057322b8b8bb8b0f1`.

Exact user message `cd258922-454a-432d-bbd3-ef1ffa117f68`, session key `agent:main:main`, transcript ID `2533a17b-faa7-4d9f-80f3-80516fab759a`, recovered through bounded `sessions_search` and anchored sanitized `sessions_history` (no raw transcripts):

> “instead of it, just zooming in on the desk that sits there in the room … basically create a new scene … still the same room … Didi potentially sitting behind a kind of counter, like you've walked up … maps in front of it … folded maps to hand out … eventually not just have quick FAQ answers, but … real interaction.”

User explicitly places building the conversational agent **after** getting the experience shipshape. Assistant confirmation `a3ab0c32-13d5-41b9-83cf-c94d174ea1f7` in the same session records matching architecture/materials/light, optional Didi, maps, initial FAQ and later companion. Same message records universal Base Camp escape hatch and preserving current location on refresh. Transcript search initially warned indexing in progress: recall is partial overall, but this exact relevant user message was recovered in full.

Existing implementation sources: `docs/sandbox2-phase4-station-2026-12-02.md` (stable desk ID and ten-question FAQ); `docs/sandbox2-scene-led-cleanup-2026-11-25.md` (former unstaffed zoom and static guidance, superseded only for new counter presentation); `components/ranger-desk.tsx` (all ten existing question/answer/CTA records retained byte-for-byte). Release context: `outputs/dydd-sandbox2-2026-12-02/latest-corrections/HANDOFF.md` in workspace.

## Implementation

- `desk` now owns a NEW same-building counter artwork; no longer reuses a zoomed station image. Optional Didi is omitted; no fabricated host or agent state.
- Spread map plus three folded-map stacks, carved tropical timber, matching jungle windows, warm light and sparse side shelves. Original station/artwork files are unchanged. New art provenance in `sandbox2-ranger-desk-art-provenance.json`.
- Source-plane “Unfold the Discovery Map” opens the actual existing `relief` scene. “Find your bearings” opens real authored guidance in a native modal with explicit keyboard wrapping, Escape/close/backdrop dismissal, initial close-control focus and opener restoration.
- Reuses all ten existing authored answers and original route CTAs. No fake chat/text input, AI request, invented recommendation/scoring/access rule, personal result or backend endpoint.
- Counter is a separate source plane with actual departure/arrival dissolve, native portrait pan and source-registered lantern ambience. Reduced-motion stops owned animations.
- Stable `?scene=desk`, browser Back/Forward and refresh preserved. Existing Ranger Station/Base Camp return controls and universal home navigation remain. Approved map, Trails book, Field Kit, course and DesignID components untouched.

## Verification and release procedure

Use optimized `npm run build -- --webpack`; shared dependencies make dev-mode CSS unreliable in this checkout. Next 16 client directive guide and repository AGENTS were read. Frontend-taste skill applied to this scenic experience; no SaaS-dashboard styling introduced.

Task artifacts and reproducible native browser QA: workspace `outputs/dydd-rangers-desk-2026-12-02/`. Every non-GET/HEAD/OPTIONS browser request is intercepted before transport. Test actual mouse/touch hit ownership at1440×1000,390×844,320×844,768×1024,844×500; all ten answers and CTAs against baseline source; modal focus wrap/close/Escape; native phone pan; map/book/journal; refresh/Back/Forward; reduced motion; explicit returns and fresh private route denials.

Run existing scene-review isolation, environment isolation, DesignPD prerequisites, artifact access/value fidelity, PDF score and40lesson/legacy/audio-preservation fixtures. Original public assets must all remain byte-identical. Record exact protected project/four alias IDs before deployment, use ONLY `node scripts/deploy-sandbox2.mjs`, then verify exact Sandbox2 project/SHA/canonical alias and no task previews elsewhere. Never use original sandbox deployer.

No customer sign-in/save, payment, email, account creation or agent integration is part of this release. Responsive Chromium emulation is not physical Safari certification. Parent owns Telegram delivery.
