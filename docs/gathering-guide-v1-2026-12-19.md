# Gathering Guide v1 — Sandbox2 only

## Target and boundaries

Authorized existing checkout `projects/dydd-sandbox2`, branch `sandbox2/immersive-forest-2026-11-24`, Vercel project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`; canonical https://dydd-online-school-sandbox-2.vercel.app/outfitter/gathering-guide. Baseline `1fa99da286d0662f41f557ed28737311e38dd85f`. Only the guarded `scripts/deploy-sandbox2.mjs` release path is used. No original sandbox, production or owner target changes.

## Implemented

- Fifth original Outfitter cubby gains a branded Gathering Guide cover on its existing contour booklet and a genuine tool plaque. All artwork outside the printed label is pixel-identical. Original asset retained. Every existing plaque engraving fits its own holder using plate-local container sizing and controlled wrapping, retaining 44px hit targets.
- Private groups use verified free DYDD accounts; owner/leader, co-leader and member permissions. Invitations are 14-day, exact-email-bound, single-account links, hashed at rest, revocable/rotatable; joining never requires creating another group or buying Circle access.
- Weekly/every-two-weeks/monthly wall-clock recurrence in an IANA time zone, month-end clamping and daylight-saving resolution; one-occurrence movement/change/skip; location or clickable online link; next gathering, recent attendance history and calendar copies.
- Custom study outlines plus four optional DYDD starter reflections, session count/completion, assigned studies and finish estimate from actual non-skipped occurrences, with completed/repeated assignments handled.
- Coming/not-coming/unsure RSVP, leader attendance, explicitly accepted/declined hosting/snacks/discussion/prayer responsibilities.
- Editable invite/reminder templates, private invitation link sharing and explicit recipient-selected previews/sends using existing suppression-aware Resend transport. Stable browser retry IDs plus durable message intent checkpoints and provider idempotency.
- Private prayer/update board with comments and answered status; leader-only requests/comments are never in member API responses. Member childcare need is self-scoped and leader-visible; leader coordination notes remain private. No children profiles.
- Compact initially collapsed native accordions, responsive 320–1440px layouts, accessible labels and status/error states. Reuses the exact account-saved global Field Notes/Forest night/Daylight/Campfire appearance preference across every section, control and expanded form. Original art and semantic assessment colors unchanged.

## Persistence and compatible reuse

Existing Circles memberships were inspected. Their paid acceptance/lifecycle constraints cannot safely provide the authorized free Gathering participation. Reuses existing verified account identity, private community concepts, Supabase server/admin clients, private bucket, serialization/optimistic revision patterns and existing email provider/suppression/idempotency. Uses only `assessment-report-pdfs/sandbox2-gathering-guide-v1/workspace.json` with exclusive `workspace.lock`, denied to direct anon/authenticated Storage access. No duplicate Circle schema, Circle memberships, billing changes or migrations. Wrong runtime project/ref/app fails closed.

## Honest v1 limits

- Existing Sandbox2 transport is exact-address owner-only (`dyddjourney@gmail.com`). Saving names/accounts or pressing Send cannot enable delivery to arbitrary participants. Provider integration exists; this is the genuine recipient-policy blocker, not missing credentials. Share the private link directly for nonallowlisted participants. No real invitations/reminders sent in QA.
- Reminders are explicit leader-sent emails with member opt-out; no automatic/background Gathering scheduler was added. Templates and previews work without transport. Provider acceptance is not inbox delivery; no fresh actual-delivery claim.
- Calendar exports/Google links are snapshots, not two-way sync or live subscriptions. No full live chat or search. Storage crash locks require deliberate operator inspection/recovery; they are never stolen on a timer.
- Chromium desktop/mobile emulation is not physical iOS/Safari certification.

## Verification and operational evidence

`outputs/gathering-guide-20261219/` contains sanitized baseline/final guards, functional reports, artwork pixel proof, responsive/palette screenshots, final deployment receipt and handoff. Regression entrypoints: `tests/gathering-guide-independent.cjs`, `scripts/test-gathering-guide.mjs`, `scripts/verify-gathering-storage.cjs`, `scripts/verify-gathering-functional.mjs`, `scripts/verify-gathering-outfitter.mjs`. Real tests use only synthetic verified accounts and exact tracked group cleanup, no real messages. `gathering-guide-protection.mjs` compares unrelated Git refs and protected targets/alias sets; `gathering-guide-db-protection.mjs` hashes 13 Circle/account tables and compares all schema/RLS and bucket configuration.

Build/typecheck and hosted exact-SHA/project/alias/protected-target release receipt are recorded alongside the final handoff rather than invented here before release.

## Profile-only appearance correction — 2026-12-19

User preference: Gathering Guide has **no independent branding/color settings and no duplicate appearance chooser**. It inherits the selected Profile palette automatically. Appearance is changed only in Profile.

The original tool embedded the shared `ProfileAppearance` chooser at its bottom: it saved the global account choice, not a separate group palette, but looked like tool-specific settings. Removed that duplicate UI/import and its local CSS only. Shared `app/layout.tsx` account resolution, `AppearanceProvider`, Profile appearance controls, all `--app-*` themed Gathering styles and group functions remain unchanged. No group branding fields or color persistence existed.
