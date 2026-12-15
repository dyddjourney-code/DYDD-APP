# Sandbox2 Scripture Memory backend evidence — 2026-12-15

## Implemented

- Account-only `GET/POST /api/scripture-memory`, real Supabase `auth.getUser`, confirmed nonanonymous email, strict Sandbox2-project runtime guard, required per-card subtopics, strict same-origin mutations, bounded streaming JSON parsing and no-store responses. Preview/review credentials and challenge URLs grant no authority.
- Private `assessment-report-pdfs/sandbox2-scripture-memory-v1/workspace.json` holds named owned topic sets, cards nested inside sets, immutable challenge cards plus original named-set snapshots, unlimited roster entries, email-bound membership, templates, attempts and explicit delivery intents.
- `workspace.lock` uses exclusive Storage create (`upsert:false`) across workers. All successful saves serialize; contenders receive409. A dead writer leaves a fail-closed lock, never an automatically stolen lease. No schema, bucket, RLS or unrelated record changes.
- Canonical DESIGN verses resolve server-side from `lib/scripture/design-memory.json`. `setIds:[]` plus DESIGN card IDs supports built-in-only challenges. Mixed/partial selection supported. Unknown/foreign cards rejected.
- Ordered recall is **LCS divided by max(expected words, supplied words)**, case/punctuation insensitive, ordered not bag-of-words. Only exact normalized sequence earns100 and automatic completion. Unique card/account mastery, attempt idempotency, distinct actor/subject partner grading, timeframe-gated attempts, timeframe leaderboard.
- Owner-only roster addition/removal and templates. `remove_member` preserves attempt history but revokes future membership and excludes removed participants from current leaderboard. Re-invite requires acceptance again. Date changes allowed until first attempt, fixed afterwards to avoid silently redefining progress.
- Explicit invitation/reminder send actions use existing sandbox recipient policy and `sendResendEmail` suppression/provider/intent logic. Immutable payload persisted before send, stable provider idempotency keys, retry without new sends once accepted. Dry-run never calls provider or email tables. Canonical links point to Sandbox2.

## Read-only platform inspection

- Configured project was exactly `atemrshtshxoqnuevvqu`.
- Existing bucket `assessment-report-pdfs` is private. Live `storage.objects` policies cover only per-account `basecamp-photos`; no direct authenticated or anon policy exposes memory/report objects.
- Existing email intent and suppression tables available. No schema/policy/bucket changes were necessary.
- Supabase changelog/docs and local Next16 route conventions inspected before implementation.

## Verification

Run `node scripts/verify-shared-memory-backend.cjs` from repository root. It transpiles the production backend/route into a VM, substitutes only a random isolated QA Storage prefix and Auth adapter, uses **real sandbox Auth accounts/tokens and real private Storage**, and prohibits provider sends. Exact QA accounts/objects are cleaned in finally. It exercises route auth/CSRF, cross-account isolation, verified email acceptance, ownership/revision guards, snapshot persistence, DESIGN-only scoring, partner actor separation, unique exact completion, >1100 roster entries, membership revocation, timeframe restrictions, private bucket bypass rejection, eight concurrent writers, dry-run and disabled-send policy. An injected fake transport separately checks durable immutable send intent and stable retries without touching provider/email tables.

Machine-readable result: `outputs/memory-shared-20261215/backend-qa.json`.
Typecheck: `npm run typecheck` passed after backend implementation and API integration additions.

Actual HTTP/browser verification and deployment are owned by the parent session. This backend lane did not deploy or commit, and did not edit frontend files.

## Lock recovery

A persistent409 can mean a terminated writer. Verify **all** memory mutation requests/workers using this namespace have stopped before removing only `sandbox2-scripture-memory-v1/workspace.lock` with trusted admin Storage access. Never automatically expire/steal it; preserve `workspace.json`. Inspect durable email intents before retrying ambiguous send actions, and reuse the original requestId. No unattended cleanup job is installed.
