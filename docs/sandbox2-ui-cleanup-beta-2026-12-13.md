# Sandbox2 interface cleanup and beta evaluation — 13 December 2026

## Authorized scope

Sandbox2 only: Camp Circles landing/setup/operations, Waypoints display, Live Fireside and a simpler Pathfinder workspace. Preserve all content, approaches, processes, business logic, ownership, membership and privacy checks. Match existing course/reflection reading and action surfaces; retain the illustrated scene/book arrivals. No production, original-sandbox or owner deployment changes.

## Presentation changes

- Camp Circle route-local reading/form/action styles; four setup-stage announcements; consistent 44px targets, focus and narrow forms. Operations keep the next gathering/preparation visible while calendar, people/sharing and high-impact administration use native disclosures. All original controls/handlers remain. Correct duplicate invitation/detail headings.
- Waypoints local reading/archive/action wrapper, clear filters and result count, explicit selected states, two-column shortcuts/archive with single-column phones. Original Scripture/attribution, reflections, related entries, subscription and server personalization/release logic retained.
- Fireside scoped overview layout and calm responsive event/media filters/actions/dialog focus. Existing calendar, timezone, registration, media, inquiry and scene entry processes retained. Existing scenic wrapper intentionally hides the duplicate app banner; not replaced with new art.
- Pathfinder: choose/write-or-insert/save guidance, clearer writing paper and source panes; optional replacement and document administration disclosed; all seven sections, whole-document, snapshots, multiple declarations, history, archive, Undo, device recovery and optimistic conflicts retained. Explicit light fields override inherited forest controls. No autosave or source write-back introduced.

## Safety / preservation

All `lib/`, `app/api/`, `public/`, content, schema and dependency files are unchanged from `8fc34f7e549b96b10b2b7cb8f35d674dd027673e`. `scripts/verify-ui-cleanup-preservation.mjs` verifies this and every original long JSX prose fragment. No real learner answers/progress, email, payment or provider delivery is changed by this release. In-memory UI transports are isolated; genuine Pathfinder persistence tests create/revoke/delete only disposable test identities and their records. A baseline historical billing test was rejected by a newer verified-Personal-membership DB guard; its five synthetic identities were cleaned. No guard was relaxed.

Preexisting untracked chapel docs, outputs, inspect script and tmp are preserved. The exact protected project production-target/alias and remote-ref baselines live in the task evidence directory. Deploy only using `node scripts/deploy-sandbox2.mjs`; independently recheck all protected targets/aliases afterward.

## Reproducible acceptance

- `npm run build -- --webpack`; `npm run typecheck`; `git diff --check`.
- `node scripts/verify-ui-cleanup-preservation.mjs`.
- `CLEANUP_BASE=http://localhost:3158 CLEANUP_OUT=outputs/ui-cleanup-beta-20261213/qa-local-final node scripts/verify-ui-cleanup-beta.mjs`.
- `PF_BASE=http://localhost:3158 PF_OUT=outputs/ui-cleanup-beta-20261213/pathfinder-local-final node scripts/verify-pathfinder-cleanup-ui.mjs`.
- Repeat both against **only** `https://dydd-online-school-sandbox-2.vercel.app` after guarded deployment.
- `CLEANUP_OUT=outputs/ui-cleanup-beta-20261213/access-hosted node scripts/verify-ui-cleanup-access.mjs`: anonymous route shells/redirects and negative unauthenticated/cross-site API checks; not authenticated journey certification.
- `PF_BASE=https://dydd-online-school-sandbox-2.vercel.app PF_OUT=outputs/ui-cleanup-beta-20261213/pathfinder-real-hosted node scripts/verify-pathfinder-hosted.mjs`: real isolated-account persistence/ownership with cleanup; no email/charge.

The Circle/Waypoints/Live harness intercepts all browser APIs (including metadata-writing GETs), denies unknown/external requests and all non-GETs. Its protected owner cookie is used only for SSR shells. GET-only subscription preflight fails closed before any Waypoints page capable of attaching an unlinked subscription. Native mouse/touch/keyboard drive interactions; closed disclosures are opened by their real summary, not by invoking hidden handlers. Fixture success does not prove backend persistence or provider delivery.

## Beta evaluation / deliverables

Shareable PDF plus editable TXT/DOCX and exact handoff/receipts: `outputs/ui-cleanup-beta-20261213/`. `FINAL-RELEASE.json` and `HANDOFF.md` are authoritative for final SHA/deployment and accepted evidence; retained early failures are not the final result.

Recommendation: a small guided personal-learning beta candidate, not blanket paid/provider-delivery launch certification. Fresh ordinary learner signup/email/return/access/reflection/completion/relogin still requires acceptance before promising that whole journey. Physical Safari/Android and screen-reader QA, live charging/mail/PDF delivery and real multi-person community/observer flows are not certified by UI fixtures. John’s walkthrough, decisions, tester instructions, route checklist and prioritized open gates are in the report.

Baseline harness maintenance debt is explicit: Waypoints content test compares against superseded FruitLife360 terminology; personal membership test loader cannot resolve a newly imported CSS module; the billing fixture attempts Circle insertion before the newer required Personal grant. These are not cleanup regressions and must not be used to justify weaker permissions or reverting approved terms.
