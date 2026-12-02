# Sandbox2 arrival and immersive wayfinding corrections — 2026-12-02

Supersedes the Phase3 automatic-review arrival boundary and Phase4 grouped station toolbar. Later book/interior redesign phases remain paused. Release only this branch/project through `scripts/deploy-sandbox2.mjs`; protected original Sandbox, public beta and owner aliases must retain their exact targets.

## Genuine customer entry

- `/base-camp` is now a scene-only page, not a redirect that automatically creates a review persona or loads HQ/Passport bookkeeping. The existing animated foundation remains visible behind a centered translucent checkpoint with the exact approved welcome copy.
- `ForestNavigation` owns one server-derived arrival projection refreshed with a no-store GET and window focus. Only provider `getUser()` verified/unverified user statuses count as genuine authentication. A review cookie/name/query never counts. While unauthenticated or unavailable, the entire menu, skip link, Enter, book, room controls and direct scene state are absent; only Sign in and Register are interactive at camp. After genuine sign-in the whole panel is unmounted.
- Scene initialization/travel/book actions fail closed too. Middleware denies anonymous learner-page/deep-link requests at the checkpoint and strips review credentials before real-user routes load; it does not turn review URLs into privileged sessions. Public callback/reset/support and anonymous token/observer assessment routes retain their existing guards and behavior.
- Sign in/Register reuse existing login server actions, safe-return policy and callback. Protected lesson/invitation paths retain their internal next destination through the checkpoint; review credentials and external/looping return URLs are rejected. Register explicitly explains the verification email, confirmation link and subsequent sign-in. No pricing, roles, entitlements, assessment scoring, reports, course/save logic or existing signup/password actions were replaced.

## Necessary shared-auth callback correction

Read-only live configuration proved Sandbox2's `DYDD_APP_URL` was already correct, but its **shared original-Sandbox auth database** permitted only the original Sandbox redirect origin. That would return verification links into the wrong application. Added only `https://dydd-online-school-sandbox-2.vercel.app/**` to `uri_allow_list`, merging rather than replacing its existing entry. Full current before/after comparison proved this was the sole changed configuration key: original `site_url`, original callback entry, required email verification and every other provider field remained unchanged. No schema/RLS/account/result changes. Private full snapshot is in protected workspace `.secrets`; sanitized evidence is `corrections/auth-callback-allowlist-merge.json`.

## Scene material and spatial controls

- Replaced the CSS geometric sign with generated photorealistic aged timber, carved lettering, two short iron chains and beam mounting plates. Only the physical object pixels were isolated; all generated surrounding porch pixels were discarded. Transparent registration follows the original 1672×941 source crop (1040,245)-(1410,490). Original art and nature/lamp implementations remain byte-identical. See `sandbox2-correction-art-provenance.json` and reproducible mask script.
- Enter is a transparent, readable native button at the foot of the stairs, with an accessible full destination name and ≥48px touch area. It uses the existing camera/history transition. Authenticated menu travel remains an alternative.
- Map, Desk and Discovery Center controls live in the source-art plane over the actual relief table, desk and doorway. No bottom-left grouped station toolbar remains. On portrait phones/tablets the room remains immersive and can be explored by native horizontal scroll/swipe; all controls stay on their real objects and keyboard focus brings them into view. A noninteractive hint explains the pan. Resize/orientation restores the appropriate framing.
- Spatial anchoring uses CSS `translate`, separately from active-state `transform`: the preexisting global `button:active:not(:disabled)` selector otherwise overrides transform-based centering and can move a touch target off the finger. Native touch QA caught and verified this fix. Departure ghost copies preserve source-plane dimensions/translation and horizontal scroll registration.

## Verification and limits

Workspace evidence: `/home/openclaw/.openclaw/workspace/outputs/dydd-sandbox2-2026-12-02/corrections/`.

- Optimized Webpack build, generated typecheck, focused genuine-session/review boundary and provider-state fixtures; existing account/course/prerequisite/Passport/public metadata/authored-content regressions. Metadata fixture updated for the already-async root layout rather than accidentally invoking real auth.
- Actual Chromium desktop/phone/narrow/tablet/landscape captures and native hit tests; genuine existing confirmed Sandbox walkthrough account, provider verification plus server getUser; welcome panel absence, stairs entrance, native room pan, all three real scene destinations, existing book/Escape and ranger FAQ. Separate empty/review-cookie contexts assert exact copy, exactly two interactive links, no menu/Enter and no direct scene/book/query/bootstrap bypass. History, menu alternative, orientation and genuine-cookie removal/restoration are checked separately.
- Browser QA blocks all non-GET/HEAD/OPTIONS application requests. The genuine test session was issued privately through the ordinary provider for the existing confirmed walkthrough identity without sending email, creating an account or resetting a password. It is not a mocked client status, public-review credential exchange or fresh customer signup. No actual email delivery, signup email click, password submission, payment, assessment submission or business save is claimed. Ordinary auth session issuance/last-sign-in and existing refresh behavior are auth-side effects, not a claim of zero provider transactions.
- Chromium touch emulation is not physical Safari/iOS certification. Portrait room exploration is intentionally panoramic, not a full-room thumbnail or new generated interior.

## Release

Publish only through the guarded Sandbox2 script after local acceptance. Final commit/deployment identity, hosted acceptance and protected-alias proof are recorded in the workspace `corrections/HANDOFF.md` and `release-isolation.json`; the self-referencing release SHA is intentionally not hardcoded here. Parent owns visible Telegram delivery; this document and the ledger are not delivery.
