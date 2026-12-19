> **2026-12-19 scope correction:** Profile palettes now apply ONLY to Profile, trails (courses), Scripture Memory and Gathering. Passport and every physical book/tool retain original book-standard colors including page turns; Circles and illustrated-world surfaces do not inherit Profile appearance. This supersedes account-wide statements below. See `sandbox2-four-palette-readability-2026-12-19.md`.

# Profile → Appearance — Sandbox2

Four curated palettes recovered from `components/memory-experience.module.css` and the existing Profile palette definitions: Field Notes (default), Forest night, Daylight, Campfire. Profile visual previews show all four independently of the currently selected theme.

The Field Notes quiet-text token is slightly deepened from `#5e6654` to `#59614f` so small text on its canvas panel meets WCAG AA; the curated surfaces, forest cloth and accent remain unchanged.

## Storage / rendering

Use existing Supabase account metadata (`auth.updateUser({data:{sandbox2_appearance}})`), not new tables or a browser-only preference. Only the authenticated account can update its own cosmetic key. Nothing interprets the key as authorization. Unrelated metadata is merged/preserved. No schema/RLS/auth/membership/billing/scoring changes. No email or password update is requested.

Root layout reads the verified current user and emits `html[data-appearance]` in server HTML; CSS supplies all tokens before hydration. Missing/unknown values fall back to Field Notes. No localStorage/cookie value can transfer a prior user's appearance into another account. Successful saves update the visible application immediately and refresh the server tree. Returning to the tab or focusing the window refreshes the authoritative server projection; reload also reads the account directly. This is not realtime push to an already-visible remote device. Offline failures retain the readable current palette. Preview accounts can inspect looks locally but explicitly cannot save them to a real account.

Existing art scenes and badge image bytes are untouched. Semantic UI tokens style reading surfaces, account and Circle workspaces, forms and dialogs. Assessment identity/gift/chart colors retain their existing meaning. Passport cloth artwork remains original; interior paper and controls follow the account choice. DesignID matrix/snapshot areas retain a neutral pale backing and original dark ink so their meaningful reflection tints stay readable, and illustrative Circle comparison charts keep their original chart palette. Circle admin approval views are excluded from the learner workspace overrides.

## Verification and release evidence

Evidence under `outputs/profile-appearance-20261218`: webpack build, typecheck, local/hosted browser QA, synthetic account roundtrip/isolation, error-state verification, palette text-pair contrast checks and JPG previews. Browser QA writes only the appearance key of randomly-created isolated QA accounts; those accounts are signed out and removed afterward. Existing owner credentials are used read-only to review gated class/Circle surfaces, not to save a customer preference.

Sandbox2 only: `scripts/deploy-sandbox2.mjs` enforces exact project/branch/pushed SHA, canonical alias and unchanged original sandbox/production/owner target receipts. Never use the generic sandbox deploy script for this feature.

Repeatable checks: `node tests/profile-appearance.cjs`; `node tests/profile-appearance-browser.mjs` (local built server); `APPEARANCE_BASE=https://dydd-online-school-sandbox-2.vercel.app node tests/profile-appearance-browser.mjs` (only after guarded release). The browser suite refuses any other hosted target.

Local verification passed: optimized webpack build and standalone typecheck; 177 account/persistence/native Passport checks at 1440/390/320, 225 actual class/Circle/native curriculum/planner checks at 1440/390, eight profile edit/cancel/form/independent-miniature cases, and four actual saved reflection-matrix cases retaining all exact approved category colors. All 28 curated foreground/background text pairs meet 4.5:1. All 455 tracked brand assets remain byte-identical to `08c726bb`; scoring/auth/membership/billing/Passport library and schema source are unchanged. Owner surface checks block mutating browser requests; only isolated QA account preferences are persisted and those accounts are removed.

## Follow-up: matching Profile disclosure

Appearance now uses the same native `<details>/<summary>`, shared header/body styles and plus disclosure mark as Account. It starts collapsed, supports pointer/Enter/Space toggling, and leaves all four palette choices, saving and theme behavior untouched. The existing browser suite opens Appearance before choosing and targets Account by its stable `#purchases` ID. Focused release evidence: `outputs/profile-appearance-20261218/collapse-*` (build/typecheck, hosted desktop/mobile toggle and independent-session account-persistence checks). No schema or persistence changes.
