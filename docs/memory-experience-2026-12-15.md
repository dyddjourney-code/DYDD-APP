# Sandbox2 Scripture Memory experience — 2026-12-15

## Boundary and source

Authorized existing Sandbox2 project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH` only; canonical `/outfitter/scripture-memory`. Baseline `b94e6647284adef472878aa1fb4e9eaddacba3ef`. The existing host gate is unchanged. All 47 DESIGN NIV source cards, starter passages, original source metadata and XLSX remain byte-exact. No room/art/scene/shared CSS, auth, API, schema, dependencies or learner database changes.

Read `AGENTS.md`, `docs/design-memory-2026-12-15.md`, existing component, route/scene host gate, storage model, Next use-client guide and protected deploy script before implementation. Applied `design-taste-frontend`; retained established CSS-module architecture and existing bundled DM Sans rather than adding Tailwind or animation dependencies. Browser memory originally has no server persistence or scheduler, so this release extends its honest browser-local architecture rather than implying account/cloud synchronization.

## Delivered interactions

- Four saved palettes: Forest night (dark), Daylight (light), Campfire (dark frame/light card), Field notes (light frame/dark card). Scoped tokens and explicit paragraph contrast avoid inherited forest styles. Palette descriptions are visible; selection uses aria-pressed, not color alone.
- Eight DESIGN category groups with counts and selectable chips; category select remains for existing workflows. Custom cards have real subtopic/topic grouping. Kits, all/random/recent/last-four-learned and original three-stage topic/verse/reference workflow remain.
- Personal challenge: selectable DESIGN group and distinct-card goal; only an exact whole-verse comparison counts, case/punctuation normalized by the existing comparator. Wrong words and duplicate exact recalls do not add progress. Goal/category/completed IDs persist locally; manual learned marks remain separate. New challenge explicitly replaces the old challenge.
- Verse sharing: native share when supported; copy fallback; actual downloadable social-ready 1080px PNG and editable standalone SVG containing complete text/reference/translation and selected card palette. Native-sheet completion is not represented as confirmed delivery; cancellation and denied clipboard have explicit fallback states. No service sends anything.
- Challenge sharing: generated canonical URL hash contains only version, DESIGN category, goal and palette. Allowlist validation rejects malformed/unknown/impossible goals and strips extra properties. No custom text, identity, completion, schedule or account token in links. A fresh recipient previews the challenge without auto-start, accepts into their own private zero progress, or dismisses. No shared leaderboard or sender notification. Native share/copied link only; no unsolicited sends.
- Practice rhythm: date/time; daily, weekdays, weekly, once, or randomized 15–120-minute checks; Daily 8 am and Weekdays noon presets. Local state stores the next check; returning after it is overdue exposes a visible nonmodal check notice, including while practicing or scrolling. Start random check, snooze and skip are real state transitions. Pause/resume/remove persist. One-off past dates are rejected. Random checks require return/open-page timing and do not generate a fake random-calendar rule.
- Calendar ICS: actual downloadable VEVENT/RRULE/VALARM with floating local time and RFC line folding, for nonrandom active schedules. The user must import it, confirm local time and permit calendar alerts. Calendar events are independent: editing/pausing/removing browser schedules does not alter prior imports.
- Device notifications: explicit optional permission request only; session-only opt-in; checks run only while page is open. Permission errors are handled. No service worker, durable server notifications, background push, automatic email or SMS exists or is claimed.
- System check: real localStorage write/read/remove probe; 47-card count; browser clipboard/share/Notification capability; bounded no-cache network HEAD; next saved check and explicit missing durable-server-notification report. This interprets “system check” as practice-tool/reminder diagnostics; the original accurate recitation comparison remains available separately.

## Persistence and privacy

Existing `dydd-outfitter-memory-v1` custom/learned key is retained. New `dydd-memory-experience-v1` contains palette, challenge and schedule only. Recitation text is not persisted/uploaded. This public artwork-review route does not become an account-data endpoint. Same-browser storage is not an authenticated personal vault; page status explicitly says browser-only/no account sync. Clearing site storage removes local state. Failed storage uses session state with visible failure text, never a false saved claim.

## Reproducible acceptance

- `npm run typecheck`; `npm run build -- --webpack`.
- `node scripts/verify-memory-scheduling.cjs`: weekday/weekend, weekly, expired once, random bounds, spring/fall DST, valid/invalid invite round-trip/allowlist, RFC5545 folding, calendar payload.
- Optimized preview port 3132: `node scripts/verify-memory-experience.cjs`; `node scripts/verify-memory-experience-edges.cjs`.
- Original all-source acceptance: `DESIGN_MEMORY_ORIGIN=http://localhost:3132 node scripts/verify-design-memory.cjs` (327 checks).
- Set `MEMORY_ORIGIN` / `DESIGN_MEMORY_ORIGIN` to canonical Sandbox2 for actual hosted acceptance; no non-read HTTP requests allowed. Independent recipient browser context, exports, state transitions, reloads, failures, rendered contrast and desktop/mobile screenshots are exercised.
- `node scripts/memory-experience-safety.mjs` before commit/deploy; `node scripts/memory-experience-safety.mjs --after` after guarded exact-SHA Sandbox2 deployment. Compare all original tracked files except the one authorized original memory component; compare 3 protected project targets and aliases, 4 project alias-name sets, and unrelated remote refs.

Artifacts: `outputs/memory-experience-20261215/`. Browser tests use isolated ephemeral profiles and no actual learner records. Native OS share delivery, imported-calendar alarm delivery and physical Safari/Android are not certified. No real notification test or external invitation was sent.

## Local accepted candidate

Final optimized build: 141 routes; TypeScript and diff checks PASS. 59 new end-to-end checks, 20 edge/contrast/failure checks, 16 recurrence/calendar/DST/recipient validation checks, and all 327 original NIV/custom/learned/navigation/download checks passed. Actual four-palette desktop, phone practice, independent recipient and generated 1080px PNG were personally inspected. Rendered verse contrast passes 4.5:1 in all palettes. Protected baseline records 2,036 unrelated tracked files and all four project alias sets. Hosted release evidence is recorded in the output handoff after exact-SHA deployment; do not infer hosted acceptance from local results.
