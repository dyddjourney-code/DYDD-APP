# Sandbox2 Phase4: Ranger Station connections

Presentation-only continuation of Phase2 navigation and Phase3 arrival. Branch `sandbox2/immersive-forest-2026-11-24`; deploy exclusively through `scripts/deploy-sandbox2.mjs` after scoped commit/push and build/typecheck/native acceptance. Protected original Sandbox, public beta and owner projects must retain exact targets/aliases.

## Active surfaces

- `DydiAdventure` station choices: Discovery Map → stable `relief`; Discovery Center → stable `classroom`; Ranger Desk → stable `desk`. Native travel/history/camera functions unchanged. Existing map, book and ten-question FAQ reused; FAQ is initially open at the desk.
- Discovery Center replaces active Learning Center headings, image descriptions, transition messages, book imprint/close accessible return name and Journey arrival label. No stable curriculum, classroom or response IDs renamed.
- Every scene destination has an explicit Ranger Station / Base Camp return (Station itself offers Base Camp). Book keeps native close/Escape/focus return to Discovery Center plus explicit Station and Base Camp links, retaining unrelated current query/hash while removing only book state.
- Direct `/ranger-station` keeps its own genuine map and `#ecosystem-map` / `#ranger-desk` anchors; existing hero objects and content navigation expose the same three choices. Return anchors and camp links are visible in the active environment wrapper. Review-aware links use an explicit Suspense boundary for static-page compatibility.
- Approved source art, 13 scene-map targets/coordinates/CTA destinations, direct-map targets, account/access/course/scoring/provider policies unchanged.

## Verification / reproducible evidence

Workspace `outputs/dydd-sandbox2-2026-12-02/phase4/` owns native GET/HEAD/OPTIONS-only harnesses `qa.mjs`, `qa-map.mjs`, `qa-connections.mjs`, 5-viewport captures/results, build/typecheck, asset preservation and release-isolation proof. Launch optimized build on port3157; run with `QA_BASE=http://localhost:3157` or exact Sandbox2 alias and `QA_PREFIX=hosted`. Do not rebuild while a server is using that build directory. Always close browser and owned server.

No real account/session, submission, save, email or checkout is exercised. Existing provider refresh and HQ award bookkeeping can be server-side side effects for real identities; use only established review context and fresh anonymous contexts. Chromium touch emulation is not physical iOS/Safari certification.

Book redesign/order/filtering, Field Kit journal, new Desk art/agent, Profile/Fireside redesign are later phases and intentionally absent. Parent owns visible Telegram delivery; child ledger/evidence are not delivery.


## Superseded station presentation

The authorized correction pass removes the grouped toolbar in favor of source-anchored object hotspots and native portrait room exploration; existing destinations remain. See `sandbox2-arrival-corrections-2026-12-02.md`. No later book/interior redesign is included.
