# Sandbox2 Resend lifecycle — 2026-12-16

> Historical build receipt. The webhook-capacity blocker and no-real-delivery limitations below were resolved for owner-only application mail on December17; see [the activation receipt](sandbox2-email-activation-2026-12-17.md). Shared authentication was subsequently routed safely to Sandbox2 on December17; see [the auth routing release](sandbox2-auth-routing-2026-12-17.md).

## Scope and target

Only `projects/dydd-sandbox2`, branch `sandbox2/immersive-forest-2026-11-24`, Vercel project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, canonical https://dydd-online-school-sandbox-2.vercel.app. Other application repositories were inspected read-only. Sandbox2 shares Supabase `atemrshtshxoqnuevvqu` with Sandbox1; an environment-variable switch alone cannot isolate durable jobs.

## Shipped coverage

| Flow | Trigger and controls |
| --- | --- |
| Account welcome/start help | Genuine newly verified account; trusted SHA256-email signup intent is recorded by the service before confirmation dispatch, using database timestamps. Headerless GoTrue confirmation routes only attributed new accounts. Existing account creation cannot be relabeled. Shared provider-owned Auth confirmation/recovery is not duplicated. |
| Course enrollment, inactivity, completion and recommendations | Existing persisted workbook/checklist events; actual canonical completion and saved assessment/access state; shared low-noise cadence and opt-ins; no historical event import. |
| DesignID, DesignPD and Spiritual Gifts report ready | Existing actual report writers supply snapshot/owner/type and Gifts session identity. Both application preflight and transactional submission fence recheck persisted artifact readiness, recipient, owner, session linkage and exact issued locator. A failed/preview-only PDF never produces a report-ready email. |
| Fruitful Life 360 | Existing observer invitation/day-five reminder and genuine ready-artifact report notification use the durable application lane; completed/removed/expired observer eligibility stops retries. Existing policy suppressing participant self/status chase messages remains. Report generation itself was not activated or historical report jobs drained. |
| Circles forming/invitations | Saving a name/email is not sending or accepted membership. Current approved D01/D02 content, held invitation bridge, token/expiry/current roster and actual account acceptance; four-day invitation reminder and no missed-reminder backfill. |
| Circle participant/leader sequences | Approved and finalized actual schedule revision; per-message approve/exclude/restore and optimistic revisions, accepted membership, actual timezone/dates/breaks and two routine participant messages per meeting week. Existing leader and custom messages retain their checks. |
| Memory Cards | Names+account emails, explicit recipient selection, preview, queue invitations/reminders and member reminder opt-out. New queue adapter is enqueue-only. Worker rechecks challenge/member/revision/invitation generation and holds the same exclusive Storage lock as roster edits through final submission. UI says queued is not sent/delivered. |
| Waypoints | Separate subscriptions, confirmations, jobs, unsubscribe history, content/releases/personalization/social tables. Only approved content supporting nine future scheduled releases copied; no subscribers, tokens, historical releases or deliveries copied. Double opt-in, published future-relevant content, membership, global opt-out/suppression, frozen recipient/payload and SQL send-time fence. |
| Requested account service/export and support | Existing authenticated account-service eligibility and support intake preserved; no new promotional mail disguised as service. |

## Durable isolation and reliability

Five core `dydd_s2_` delivery tables plus eight optional Waypoints tables and one service-only signup-intent table. All have RLS enabled; anonymous/authenticated roles have no direct delivery-table grants. Original business data remains shared. RPC clones use `_s2` and preserve original function bodies. The server/admin/browser clients tag genuine application writes. A before-insert event router diverts tagged source events before the old queue sees them; headerless Auth events use trusted DB-timestamp provenance. Circle cancellation dispatch skips the legacy queue for marked Sandbox2 edits; unmarked source edits invalidate both relevant queues.

No previous lifecycle jobs/events/messages/subscribers were copied. Isolated activation timestamps and transport cutoffs prevent backlog replay. Existing immutable content, stable business-event keys, leased claims, bounded retries, 23-hour ambiguous-send reconciliation, suppression, durable unsubscribe tokens and final send-time eligibility are retained. Provider idempotency is prefixed `sandbox2:` and webhook tags identify `sandbox2`, not the generic Sandbox1 tag.

Global optional preferences and bounce/complaint suppressions remain shared deliberately, so Sandbox2 cannot bypass a safety stop. Per-application delivery and Waypoints subscription status remain isolated. The actual scheduled endpoint runs the isolated lifecycle and Waypoints workers only; the unrelated shared Fireside preview worker is not invoked. Runtime refuses the wrong app origin/ref/project, and returns503 for incomplete application runs.

## Activation boundaries and honest limits

- Runtime uses the existing verified DYDD From identity and sending-only key. Credentials are encrypted in the Sandbox2 project and staged only in `/home/openclaw/.openclaw/secrets/dydd-sandbox2-email.json`; never committed.
- Existing exact owner-only sandbox recipient allowlist is preserved. Nonallowlisted real people cannot receive email merely because their name/email was saved. No real participant test mail was sent.
- Resend read-only administrative probe confirms `mail.discoverdivine.design` is verified. Domain verification is not delivery evidence.
- Resend rejected a third webhook with403 `validation_error`: “You have reached the webhook endpoint limit of your plan. Upgrade to add more.” The existing Sandbox1 and DPG webhooks remain unchanged. Receiving/signature code and secret storage are ready, but provider delivery tracking is **not registered/active**. Admin UI reports that boundary.
- Shared Supabase Auth still points at Sandbox1’s signed Send Email Hook/site URL. Those settings were not changed. Sandbox2’s own dormant signed-hook code now uses Sandbox2 URLs, but was not activated against shared Auth. Fresh actual signup/recovery dispatch is not claimed verified.
- Existing Sandbox PDFMonkey generation guard remains: this email change does not create paid reports or assert preview-only reports are PDFs. Report-ready paths wait for genuine persisted ready artifacts. No historical FruitLife report worker backlog was processed.
- No genuine Resend send/accepted/delivered/inbox event is claimed from mocks or synthetic webhook fixtures. Headless responsive Chromium checks are not physical iOS/Safari certification.

## Operations

Apply migration files through the documented scoped database operator, then deploy only with `node scripts/deploy-sandbox2.mjs` after pushing the exact branch. Both namespace migrations were executed directly through the Management API and verified; do not blindly replay non-idempotent CREATE TABLE migrations.

The new five-minute job is `dydd-sandbox2-lifecycle`; existing `dydd-sandbox-lifecycle` remains unchanged. Its bearer secret is only in protected staging/encrypted runtime. Cron SQL is staged at `/home/openclaw/.openclaw/workspace/.secrets/sandbox2-email-cron.sql`. Verify both `cron.job_run_details` and matching `net._http_response` status/body/runtime; a successful pg_cron SQL call only proves the HTTP request was queued.

After provider capacity is resolved: run `node scripts/configure-sandbox2-lifecycle.mjs --prepare --retry-registration`, redeploy the guarded Sandbox2 target so its new signing secret is current, then run `node scripts/configure-sandbox2-lifecycle.mjs --activate`. This creates a separate registration and verifies existing registrations are unchanged; never repurpose/delete another app’s webhook.

## Evidence

Runtime/migration/operator results, protected-project baseline/comparison, live rolled-back database fixtures, actual headerless Auth confirmation fixture, local/hosted browser UI fixtures and screenshots are under `outputs/email-lifecycle-20261216/`. Final receipt records exact SHA/deployment and automatic-run evidence. Tests distinguish real database/Storage/Auth actions from mocked transport/UI identity. Synthetic fixtures are deleted or transactionally rolled back; no real provider dispatch occurs.
