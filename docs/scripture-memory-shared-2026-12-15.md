# Sandbox2 account-backed Scripture Memory expansion

## Authorized boundary

Only `projects/dydd-sandbox2`, Sandbox2 Vercel project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, and its canonical `/outfitter/scripture-memory` route. Baseline `d8cea1e408319cfc90558643b87387cc3d04e49b`. Original Outfitter art, authored NIV JSON/source metadata/XLSX, four palettes/names, personal review/share/calendar behavior remain. No dependency, original auth policy, billing, Circle table, RLS or bucket configuration changes.

Applied design-taste-frontend and Supabase skills; used the established CSS-module architecture and existing font/palette tokens. Read project AGENTS, prior memory handoff, Next route guide, Camp Circle real-session/private Storage patterns and existing Resend/sandbox transport policy.

## Data and ownership

New private Storage namespace `assessment-report-pdfs/sandbox2-scripture-memory-v1/`. Server-only service client reads/writes; actual verified Supabase cookie sessions authorize every operation. IDs and invitation links are identifiers, not bearer authorization. Preview/review access never authorizes account APIs. Cross-origin/missing-origin mutations are rejected.

All custom authoring happens within a user-named account topic set. A card has its own main topic, subtopic, verse text, reference and translation/rights label. Sets reopen/edit with revision checks. Legacy browser cards remain untouched as import-only recovery data and are copied into a named account set only after explicit user action; no orphan practice kit remains. New standalone/orphan card creation is removed.

A shared challenge saves selected canonical DESIGN and/or owned topic-set cards as immutable snapshots. Subsequent source edits/deletion do not alter an ongoing challenge. Owner adds names/emails without a seat-count ceiling. Invitation acceptance requires the matching verified account email. Owner removal blocks further practice without rewriting historical attempts. Accepted participants see aggregate group progress and redacted roster addresses; owners see their roster.

Exclusive Storage create provides a cross-instance write lock; writes read fresh state under that lock. It is intentionally never stolen on timeout, preventing suspended-writer overwrite. A process crash can require explicit lock recovery after confirming no writer is active. This is persistent shared state, not an in-browser simulation, but not a high-volume realtime database implementation. One workspace JSON object grows with use; storage/request/provider limits still apply. The API request-byte budget allows larger rosters in multiple batches and is not a participant seat cap.

## Practice and scoring

Server computes ordered longest-common-subsequence credit divided by the larger expected/supplied word count. Missing, extra and out-of-order words reduce the percentage. Exact normalized full-word sequence alone earns automatic mastery. Case/punctuation ignored. Recitation text is submitted for computation but not stored in the workspace; score/actor/subject/card/time are stored. Peer grades require a distinct accepted participant and record correct/incorrect separately. Unique verse mastery counts at most once per person. Attempts count only within the saved challenge timeframe; organizer-local date boundaries are converted to exact shared timestamps. Dates cannot be changed after recorded practice. Group and per-person progress graphics use actual saved results, not seeded figures.

## Email: intentionally honest readiness

Provider integration reuses existing `sendResendEmail`, durable intent/idempotency, suppression checks and exact-address sandbox transport policy. Creating a challenge, adding a roster or editing a template never sends email. Only an explicit send action can request invitations/reminders. Templates support `{{name}}`, `{{challenge}}`, `{{start}}`, `{{end}}`, `{{url}}`. Rendered message dates include explicit UTC times to preserve the exact shared interval across device timezones. Provider delivery remains subject to existing recipient policy; no unrelated app credential is copied or policy relaxed.

Read-only Sandbox2 hosted environment metadata initially showed no Resend provider key. Therefore editable templates/provider wiring and membership work are implemented, while actual email delivery must remain visibly disabled on that runtime. Rendered no-send personalized previews and copyable shared links work without a provider. QA uses dry-run previews only; no real invitations, reminders, auth mail or device notifications are sent. A final runtime response/evidence records actual delivery readiness.

## Repeatable release verification

1. `node scripts/memory-shared-safety.mjs` captures protected projects/aliases/unrelated refs before release. `node scripts/memory-shared-db-safety.mjs` captures original Circle/profile/progress/reflection table hashes, schema/RLS and bucket configuration.
2. Compile `npm run build -- --webpack` and `npm run typecheck`.
3. Start isolated optimized preview on port3162 using the output launcher; `node scripts/verify-memory-shared-api.mjs` creates three confirmed synthetic `.invalid` accounts without sending auth emails, then verifies real persistence, membership acceptance, cross-account isolation, server/peer scoring, retry dedupe and >200-member roster.
4. `node scripts/verify-memory-shared-ui.mjs` uses those real isolated sessions and native desktop/phone controls. No email actions permitted. `node scripts/verify-memory-shared-niv.cjs` retains original 47-card, starter, reveal/review/navigation/download acceptance; obsolete standalone-card creation is replaced by the new account suite. Existing personal-experience/scheduling/contrast suites remain relevant.
5. Commit/push only owned paths. `node scripts/deploy-sandbox2.mjs` enforces project/branch/pushed exact SHA and protects three other production targets. Do not use the original sandbox deploy script.
6. Repeat account API/native UI/NIV acceptance against `MEMORY_SHARED_ORIGIN`/`DESIGN_MEMORY_ORIGIN`/`MEMORY_ORIGIN=https://dydd-online-school-sandbox-2.vercel.app`; inspect actual JPGs. Never infer hosted acceptance from local fixtures.
7. `node scripts/cleanup-memory-shared-qa.mjs` removes only exact generated synthetic accounts and their owned isolated records, preserving all other memory data. Verify original data/config and deployment aliases with both safety scripts `--after`.

Artifacts and final release receipt: `outputs/memory-shared-20261215/`. Physical Safari/Android, closed-page calendar/OS alert delivery and real provider acceptance are not certified by Chromium touch emulation.
