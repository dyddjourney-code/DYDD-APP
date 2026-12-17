# Sandbox2 Resend activation — December 17, 2026

> Application-mail activation receipt. The authentication boundary described below was subsequently resolved with a reviewed URI-only shared Auth router; see [the authentication routing release](sandbox2-auth-routing-2026-12-17.md). The owner-only recipient policy remains unchanged.

## Deployed

Canonical app: https://dydd-online-school-sandbox-2.vercel.app

Runtime source `ca911f61492731b06156c17b72f5a1a52a024484`; READY deployment `dpl_AdgfYYpodHKK8TzVwCAZ6JBEtnXm`, exact project/alias verified by `scripts/deploy-sandbox2.mjs`. This was a configuration-only redeploy: it includes the existing lifecycle build and subsequent course/visual changes without modifying application behavior.

The Resend plan upgrade removed the endpoint-capacity blocker. A **separate** Sandbox2 registration `6738a45a-78ff-471d-b450-381e8e4510b5` is enabled at https://dydd-online-school-sandbox-2.vercel.app/api/webhooks/dydd-email for `email.sent`, `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.failed`, `email.complained`. The two pre-existing Sandbox1/DPG registrations were compared by ID, endpoint, status and events and remain unchanged. The signing secret is in protected local staging and encrypted Sandbox2 environment variables, not source control. Sending remains on the existing narrow runtime key and verified DYDD sender. No dashboard action remains for webhook registration.

## Coverage and restrictions

All previously built application lanes described in [the December16 implementation](sandbox2-email-lifecycle-2026-12-16.md) now have active delivery telemetry: account welcome/help, course milestones/inactivity/recommendations, genuinely ready assessment/report artifacts, approved Circle invitations/member/leader schedules, Memory Cards invitations/reminders, double-opt-in Waypoints, and requested service/export mail. They remain event-driven and retain current eligibility, approvals, opt-outs, suppression, cadence, artifact checks and no-backfill cutoffs. Neither lifecycle nor optional delivery is paused. The five-minute isolated scheduler remains active; the original scheduler is untouched.

**Sandbox transport remains exact-owner-only (`dyddjourney@gmail.com`).** This activation does not enable arbitrary participant/customer delivery, create subscribers, drain historical jobs or generate paid PDFs. There are zero Sandbox2 Waypoints subscribers; a future queued G04 job remains scheduled for January8 rather than being pulled forward.

Authentication remains a separate boundary: shared Supabase `atemrshtshxoqnuevvqu` has one global Send Email Hook and site URL pointing to Sandbox1. Its complete configuration hash was unchanged. This release does not redirect the shared hook or claim independent Sandbox2 signup/recovery delivery. Changing the Resend webhook alone cannot fix authentication routing. Application mail activation and authentication isolation must not be conflated.

## Genuine delivery proof

One deliberate A03 **SANDBOX COPY PREVIEW**, not an invented real welcome event, was sent through the authenticated hosted Sandbox2 lab to the exact allowed owner. Provider ID `01a28510-9d21-7d1b-8b38-e59d14006653` reached `delivered` in both an independent Resend GET and the isolated Sandbox2 ledger through genuine signed `email.sent` and `email.delivered` callbacks. Replay of the identical hosted request returned the same provider ID. The original Sandbox1 ledger has no row for that ID. This proves recipient mail-server delivery, not inbox placement/read/open.

The owner password was not reset or changed. QA used the existing owner password session and signed out afterward. No bulk, historical, unsolicited customer or false report mail was sent.

## Checks and evidence

Evidence directory: `outputs/email-activation-20261217/` (local, sanitized operational receipts).

- `controlled-delivery.json`: real hosted acceptance, deduplication, genuine callback projection and independent provider agreement.
- `provider-proof.json`: exact active new registration and unchanged unrelated registrations.
- `hosted-signature-proof.json`: unsigned/stale requests rejected; unrelated Sandbox1 tags ignored; synthetic event-before-acceptance reconciled; duplicate events deduplicated; late sent event cannot reverse delivery; fixtures removed. Synthetic events use explicitly fake IDs and never touch genuine provider IDs.
- `auth-before.json` / `auth-after.json`: byte-hash identical shared authentication configuration.
- `protected-before.json` / `protected-after.json`: original sandbox, production and owner target/alias preservation.
- `scheduler-after.json`, `flags.json`, `queued.json`: actual execution/configuration and no historical replay.

Nine non-network, static/in-memory regression entrypoints passed: Sandbox2 namespace, Waypoints isolation, account-wide webhook filtering, provider transport retries, exact-recipient sandbox policy, report readiness/ownership, FruitLife participant-status suppression, Spiritual Gifts artifact-before-mail lifecycle, and schedule/template cadence. No live shared-queue regression suite was run because its fixtures would claim unrelated shared jobs. The provider deploy completed its optimized production build successfully.

## Safe operator commands

From this verified checkout only:

1. `node scripts/configure-sandbox2-lifecycle.mjs --prepare --retry-registration` prepares/reuses the protected Sandbox2-only registration and environment.
2. `node scripts/deploy-sandbox2.mjs` deploys only the pushed Sandbox2 branch with exact project/SHA/alias/protected-project checks.
3. `node scripts/configure-sandbox2-lifecycle.mjs --activate` enables only its registration and compares pre-existing registrations.

Do not blindly rerun old `outputs/email-lifecycle-20261216/provider-preservation.mjs`: its historical pre-registration assertion expects only the original two webhooks. The December17 provider proof correctly excludes the newly authorized Sandbox2 ID before comparing unrelated registrations. Do not replay migrations or replace other applications' webhook secrets.
