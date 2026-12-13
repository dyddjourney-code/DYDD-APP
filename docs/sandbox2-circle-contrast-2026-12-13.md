# Sandbox2 Circle contrast correction — 13 December 2026

## Root cause and narrow correction

The scene dialog sets dark reading ink (`#294a32` headings and `#465347` body), but `app/forest.css` globally forces `.contextual-purchases` to `#14281e !important`. Offer cards have their own paper background; the following subscription status and test note do not. Actual hosted contrast before this correction: heading **1.57:1**, body **1.91:1**. Landing, management, and creation all reuse that component.

The local paper palette also omitted `--green-soft`, leaving setup's numbered stage markers on forest green (`#21372b`, **1.57:1**). The finish-date summary likewise retained a dark fill while its `small` text was forcibly dark. The fix pairs these surfaces with the existing paper/sage palette inside the Circle dialog only.

The related-route audit found Waypoints' nested `.waypoint-explorer` retaining a global translucent dark panel beneath dark Search/Category labels (**1.09:1**). Its local paper wrapper now makes that nested background transparent. Live Fireside and Fireside overview had no failing sampled text pairs.

No JSX, content, artwork, library/API, business logic, pricing, entitlement, dependency, schema, or environment changes. Original scene headers/action greens remain intact; no global forest styles changed.

## Verification

- `npm run build -- --webpack`, `npm run typecheck`, `git diff --check`.
- `scripts/verify-circle-contrast.mjs`: real rendered Chromium DOM; composited CSS colors and WCAG luminance; ordinary text >=4.5:1, large text >=3:1, disabled controls excluded. Desktop 1366 and mobile 390: Circle landing, selected management, creation, schedule/finish summary; Waypoints, Live and Fireside overview. Screenshots and raw measurements in `outputs/circle-contrast-20261213/`.
- Browser APIs are fulfilled by in-memory fixtures; existing protected SSR shell cookie; GET-only Waypoints safety preflight. No checkout/cancellation, email, registration, or persisted Circle mutation occurs. Local render uses process-only `DYDD_BILLING_MODE=test` to match hosted Sandbox2 billing UI; no env file is edited.
- `scripts/verify-ui-cleanup-beta.mjs`: existing functional UI harness; `scripts/verify-ui-cleanup-preservation.mjs`: protected code/artwork/prose preservation.
- Deployment exclusively through `scripts/deploy-sandbox2.mjs`, on `sandbox2/immersive-forest-2026-11-24`; exact pushed commit and canonical alias verified. Protected production/original-sandbox/owner deployment IDs and aliases are separately compared before and after.

Limits: Chromium viewport/touch emulation, not physical Safari/Android or full screen-reader certification. Computed solid CSS backgrounds (alpha composited through ancestors), not pixel-derived contrast on artwork/gradients. Sampled content is fixture-based, not backend billing/persistence certification. Final release receipt and hosted audit live under the evidence directory.
