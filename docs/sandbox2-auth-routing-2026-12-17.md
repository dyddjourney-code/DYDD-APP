# Sandbox2 authentication routing — December 17, 2026

Canonical: https://dydd-online-school-sandbox-2.vercel.app

## Approved scope and recipient policy

This completes authentication integration for the existing Sandbox2 lifecycle delivery system, not a campaign or historical send. The preserved policy is the exact owner inbox `dyddjourney@gmail.com`, documented in the December16 lifecycle receipt and December17 activation receipt and enforced at transport and direct GoTrue hook boundaries. “All emails” activates the built future event lanes; it does not silently convert the sandbox to arbitrary-customer delivery. No recipient policy, backfill cutoff, consent, suppression, eligibility, report/artifact requirement or Circle approval gate is removed. Email-change remains deliberately unsupported because its second recipient is not approved.

## Shared dependency, isolated delivery

Sandbox1 and Sandbox2 share Supabase Auth `atemrshtshxoqnuevvqu`, so a second provider webhook could not fix signup/recovery. The implemented solution uses its existing signed Send Email Hook with a routing endpoint:

`https://dydd-online-school-sandbox-2.vercel.app/api/sandbox/shared-auth-email`

The router verifies the exact raw signed body before parsing. Only the exact signed Sandbox2 redirect origin selects Sandbox2’s handler. Every other request, including the original Sandbox1/default and invalid redirects, is forwarded byte-for-byte with the original signature to the unchanged original Sandbox1 handler. The original handler retains its own rejection rules, sender, provider idempotency, account-access behavior and ledger. There is no fallback send on network ambiguity. Sandbox2 uses its own ledger, tagged provider delivery and fixed Sandbox2 confirmation URLs; it recognizes the actual unchanged shared Sandbox1 site URL after authenticating the signature.

The shared Management API patch changes only `hook_send_email_uri`. It does **not** rotate the shared secret, change site URL, redirect allowlist, account confirmation, SMTP, user/password, schema or production Auth. The existing shared secret is reused in encrypted Sandbox2-only deployment environment. Shared Auth is not a fully isolated account realm: recovery/magic links for the same owner share a token across both apps. Requesting a newer link can invalidate an older one regardless of routing. Account password is shared between these two sandboxes, not production.

## Operational risk and rollback

Sandbox1 authentication email now traverses the Sandbox2 router. Therefore an unavailable/misconfigured Sandbox2 deployment can temporarily block both sandboxes’ auth email. This is the actual shared operational coupling; application delivery queues and protected deployments remain separate. A fully independent failure domain would require a separate Auth project/account migration, not another Resend setting.

Prepare: `node scripts/configure-sandbox2-auth-router.mjs --prepare` (encrypted Sandbox2 environment and protected before-snapshot only). Commit/push, then `node scripts/deploy-sandbox2.mjs`. Activate only after hosted unsigned rejection and signed original-handler preservation checks: `node scripts/configure-sandbox2-auth-router.mjs --activate`.

Rollback: `node scripts/configure-sandbox2-auth-router.mjs --rollback`. This restores **only** the original hook URI after checking for concurrent config changes; no redeployment, key rotation or data migration is necessary. The protected snapshot is `/home/openclaw/.openclaw/secrets/dydd-sandbox2-auth-router-before.json`; never print or commit it.

## Verification

Local router/auth tests exercise unsigned/tampered/stale denial, exact-origin routing, original raw-body/signature forwarding, nonallowlisted recipient denial, token types, stable idempotency and production disablement. Typecheck and guarded deployment build are required. The live verification script is explicitly owner-only and sends no customer/backlog mail. It exercises actual hosted Forgot password through GoTrue, genuine delivery and isolated ledger/webhook projection, non-consuming GET, explicit POST cookie-backed reset form, no password save, and direct outsider signup rollback. A final fresh owner recovery email is left usable because the test consumes a shared recovery token; newest email replaces previous sandbox access links. Fresh owner signup is not fabricated by deleting/recreating the owner.

See `docs/evidence/sandbox2-auth-router-configuration-2026-12-17.json` and `sandbox2-auth-router-live-2026-12-17.json` for actual activation and proof. Do not infer activation merely from this source document.

## Reviewed latency and retry behavior

Independent review identified Supabase's five-second total HTTP-hook budget and retry-header semantics. Original-lane forwarding is bounded to 3.5 seconds, Sandbox2's provider request to 2.5 seconds (ordinary application transport retains its existing 20-second default), upstream Retry-After is preserved, and retryable forwarding/transport failures expose a nonempty Retry-After without attempting a second send. Cold starts remain a normal operational risk rather than a guaranteed latency SLA; genuine GoTrue recovery is verified against the deployed route. The shared token/password consequence is explicit above, not “independent auth accounts.”

## Activated and genuinely verified

Deployed runtime: `7193c23c860fb1aee8399d2852b26d78473ee1c7`, READY `dpl_F8X8NBmWC1tDQDJdCYAS6LZu58GJ`, canonical alias verified. Shared hook URI-only activation completed 17:44 UTC. Production Auth hash unchanged; original shared site URL/signing secret/redirect allowlist/settings unchanged.

Hosted owner Forgot password reached GoTrue’s signed router, Sandbox2’s isolated provider ledger and genuine delivered callbacks; independent Resend reads agree. GET did not consume the token; explicit POST established a real cookie-backed owner session and reset-password form. Password and account confirmation were preserved, with **no password save**. Actual direct outsider signup failed and rolled back, with zero outsider message intents. Fresh owner signup was not exercised by deleting/recreating the established account; signup token handling is covered by the no-send regression.

Three controlled owner authentication messages were accepted/delivered across the initial verification and successful final run. No customer, bulk or historical messages were sent. The final recovery email is fresh and unconsumed; **use the newest password-reset email**, since previous shared sandbox access/recovery links may now be stale. Supabase’s per-recipient resend throttle required a 60-second wait for this fail-safe replacement; the receipt's total includes that wait and is not a hook-latency measurement. Inbox placement/read status is unobserved.

Automatic scheduler run `14950` at 17:45 UTC: actual completed HTTP200, deployed runtime SHA above, isolated `dydd_s2_lifecycle_jobs`, zero accepted sends and zero event errors. Manual post-deploy worker also HTTP200/zero sends. The sole queued G04 remains January8; no historical jobs moved or drained. Both lifecycle and optional settings are unpaused, zero Waypoints subscribers or delivery jobs. Four protected projects/37 aliases and the two unrelated provider webhooks remain unchanged.

Remaining boundaries: exact-owner-only transport (not arbitrary-customer activation); deliberate email-change rejection; shared Auth account/password/recovery-token state and router availability coupling; fresh owner signup/final password save and positive new Sandbox1 mail delivery not exercised. No Resend dashboard action or missing provider setting remains for the approved owner-only lanes.
