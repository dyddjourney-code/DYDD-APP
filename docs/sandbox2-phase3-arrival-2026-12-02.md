# Sandbox2 Phase3 — Base Camp arrival

Implemented sequentially after Phase2 `7cdb85c`, on the Sandbox2 branch only. No Phase4 room changes.

## Ownership

- `lib/basecamp/arrival-status.ts`: read-only `auth.getUser()` projection. A genuine user wins over the existing review cookie; `email_confirmed_at` distinguishes confirmed/unconfirmed. Only a matching existing sandbox review cookie yields review. Missing auth session yields guest; provider errors do not masquerade as an identity.
- Root layout passes the server-derived public enum, never user data, session, token or account metadata. `/api/base-camp/arrival` refreshes the same projection with private/no-store caching on camp mount and window focus: cached Next layouts and existing automatic review bootstrap cannot leave stale arrival labels. It does not grant access or sync accounts/progress.
- `BaseCampArrival`: paper-on-wood registration table, with distinct guest/review/unconfirmed/confirmed copy. Confirmed users see no registration/sign-in prompts; unconfirmed users do not register again. Initial checking and provider failure do not claim authentication. The existing menu already provides Profile and Ranger Station.
- Register / Sign in lead to the existing `/login` forms and exact server actions. `arrival=base-camp` changes presentation only. Safe `next` policy, callback, actions, account destinations, provider settings, pricing and course gates are unchanged. Review credentials are not copied into learner login links. No new resend/confirmation action is invented; unconfirmed guidance refers conditionally to an existing email link.
- Approved source artwork, lighting, nature motion and phase2 scene/history remain. The reversible wooden plaque reads four-letter **DYDD** and **Ranger Station**. Separate visible native entrance button uses the existing scene travel/history path and is touch/keyboard accessible. Full sign and table remain visible below the header at target viewports.

## Important boundary

`/base-camp` still establishes the existing authorized review persona for unsigned arrivals when configured. This is intentionally NOT converted into a new public signup gateway. A fresh anonymous arrival therefore reads **Sandbox review · not signed in** after the established bootstrap, not a fabricated learner identity. Truly empty-context status GET returns guest; guest table/confirmed/unconfirmed visual rendering is fixture-tested without creating/logging in accounts. Read-only QA does not certify actual email delivery, confirmation, signup, payment or saved learner actions.

Optional welcome video deferred; none was approved. No database/provider/scoring/account writes or production changes.

Evidence and release proof: workspace `outputs/dydd-sandbox2-2026-12-02/phase3/HANDOFF.md` and accompanying native safe-GET reports. All non-GET/HEAD/OPTIONS browser requests are intercepted before transport. Actual signed-in `/hq` can sync existing Passport awards, so no real learner session is used for this presentation QA.

Independent source review found no concrete blocker. Existing server `getUser()`/middleware may refresh real sessions and rotate auth cookies; browser interception does not observe server-to-provider calls. QA uses no real learner auth/refresh session and does not claim transaction-free real-user navigation. Preserving existing auth refresh is intentional, not a provider redesign.


## Superseded arrival boundary

The authorized correction pass replaces the automatic-review gateway with a genuine customer-auth checkpoint. See `sandbox2-arrival-corrections-2026-12-02.md`; earlier verification above describes the prior release, not the current entry policy.
