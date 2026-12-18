# Profile / Account / Passport — Sandbox2, December 18

> Later approved update: the fixed-Field-Notes-only appearance decision below is superseded by [Profile → Appearance](sandbox2-profile-appearance-2026-12-18.md). The original Passport artwork, account/billing boundaries and requirements remain in force.

Scope is the existing Sandbox2 checkout, branch and guarded deployment only. Applied `design-taste-frontend` with the explicitly approved Field Notes/ranger visual language overriding generic software aesthetics. Read installed Next.js client-boundary documentation. No dependencies added.

- Fixed Field Notes, no persisted browser color selector. Profile remains always visible, with its real edit/photo/save/cancel behavior. Sign out top right.
- Account disclosure contains full-width identity, access tiers, factual offer overviews, existing subscription status/cancellation/restore controls, history dialog and consolidated assessment timing dialog.
- Approved displayed offers: Free Access, DYDD Membership $4.99/month, Camp Circles $9.99/month add-on ($14.98 combined). Verified benefit descriptions come from existing membership, Circle introduction, course and timing sources. DesignPD included; no separate $15 charge presented.
- Important boundary: existing checkout backend is still the historical $10 Personal / $20 Circle Leadership contract. This task expressly prohibits backend/Stripe price changes. Subscribe/Upgrade therefore opens an honest subscription-review dialog explaining updated-offer checkout is not yet available; it does NOT send customers into mismatched-price checkout. Actual existing subscription management remains usable. This is a limitation, not a completed new-price billing integration.
- Historical rights and purchases remain intact. No Beta/lifetime enrollment UI, standalone purchases section or Blazing New Trails section. Existing grant still informs current access.
- Passport uses original badge assets, award logic, ordering/grouping and exact requirements. Cloth-bound cover opens into a desktop spread / single mobile page, with previous/next and native badge-detail dialogs. Non-earned labels are Ahead, no locked-grey boxes. No newly generated badge concepts installed.

Verification and hosted delivery evidence recorded in workspace `outputs/profile-passport-20261218`.

## Verification

- Optimized 142-route webpack build including TypeScript passed.
- `scripts/verify-profile-passport.mjs`: 108 checks at 1440, 768, 390 and 320; native Profile edit/cancel, three overview dialogs, Escape/focus return, consolidated timing/history, desktop spread/mobile page, badge requirements dialog, all-page pagination, and no horizontal overflow. No non-read browser requests or runtime errors.
- Additional browser-only GET fixtures verify all three current-access tiers, safe Subscribe review, exact supplied billing/paid-through dates and the existing cancellation confirmation. No fixture records persisted and no cancellation/payment was submitted.
- `tests/account-purchases.cjs`, `tests/environment-isolation.cjs` pass unchanged. Historical `account-subscription-boundaries.cjs` has a fixed December 17 paid-through fixture now in the past: its unmodified current-clock run correctly refuses cancellation (409), so the original contract was also verified with its November 4 clock pinned in-process; passes all ownership/date/isolation checks. No application clock or billing logic changed.
- Original main Passport legacy/profile last-section hiding rules were overridden only for the unified ranger Passport. Original generic badge award data and library remain unchanged; obsolete DesignPD $15 wording is normalized only at this presentation boundary.
- Chromium desktop/touch emulation, not physical Safari. No real payment, live cancellation, email, profile save or data mutation performed by browser QA.

Hosted owner QA retains a trusted server-side personal grant even if a browser-only access-options fixture says free; the fixture assertion explicitly respects that stronger grant. Actual hosted subscription settings currently return 503 (pre-existing availability limitation); the UI displays the returned error without estimated dates. Purchase history and access-options reads return 200. Exact date/cancellation rendering is verified with separate browser-only GET fixtures, not represented as a live billing-provider success.
