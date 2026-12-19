# Sandbox2 beta access and TEST membership operations

## Authorized boundary

Sandbox2: `https://dydd-online-school-sandbox-2.vercel.app`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`.
Existing owner: `https://dydd-private-owner-console.vercel.app`, project `prj_Aw8o5xjiMpVY9NaGvFBsamRIM4Aq`, actual live branch `fix/owner-fruitful-life-360-live-2026-11-13`. Do not deploy the stale `owner-command-center` branch or use the old full owner configuration-copy release script.

Sandbox1 and Sandbox2 share Supabase Auth and domain database `atemrshtshxoqnuevvqu`; production/private-owner data is separate `laojrzlqbkmirzcbcnyw`. Account identities/passwords are shared between sandboxes, but the new beta and billing authority is Sandbox2-only. Never describe this as two independent Auth databases.

## Existing owner console, not a new console

1. Open Accounts → **Sandbox2 invitations & access**, or `/owner/guest-access?beta_target=sandbox2` behind existing ALL-deployment Vercel authentication.
2. Select **Volunteer Beta Tester → Sandbox2**; enter the exact recipient email and name.
3. **Create volunteer invitation** creates a private recipient record only: no account, email, payment, or shared lifetime grant.
4. Copy the displayed canonical link, `https://dydd-online-school-sandbox-2.vercel.app/login?mode=signup&next=%2Fhq`. When deliberately ready, the separate **Send Sandbox2 invitation** requests one invitation email. Provider acceptance is not delivery.
5. Recipient registers/verifies that exact email, then uses ordinary sign-in. A fresh confirmed nonanonymous Auth lookup binds the invitation once. Merely viewing the preview or copying the link does not grant authority.
6. Full free beta/family access includes My Circles; scoring prerequisites, timing, ownership, consent and Circle roles still apply. It is independent from paid subscription cancellation/refund. Revoke only disables an unused invitation; earned grants and saved work are not silently removed.
7. Switching target to **Published app** preserves the pre-existing lifetime code workflow. No free-beta row writes to shared lifetime/payment grants.

The server proxy uses a dedicated server-only key, a fixed Sandbox2 origin, no redirects, exact project/ref checks and no caller-selected grant environment. Owner HTTP authority depends on the existing Vercel ALL protection; owner helpers resolve an already-confirmed configured owner for audit, not a new requester-specific Supabase login. Keep ALL protection and zero bypass grants.

## Approved pricing, TEST only

| Product | Standard | Audited owner-selected rate |
|---|---|---|
| Base, excluding My Circles | $4.99/month or $49.99/year | $2.99/month or $29.99/year |
| My Circles, separate addon | $9.99/month | $4.99/month at ten qualifying paying people; free at twenty |

Use **Owner-selected base rate · Sandbox2 TEST only** for an exact new/existing recipient, with a private audit reason. This is paid-rate signup eligibility, **not a free grant** and not a public promo code. A verified recipient can register before payment but cannot enter premium content until paid. The existing accepted Circle roster, unique-person attribution and opt-out process remains authoritative: free/beta people do not count as paying people.

Hosted paid checkout is intentionally disabled until a genuine TEST runtime key and TEST webhook signing secret are configured and a provider-signed end-to-end payment/subscription/renewal run passes. A protected Gateway sentinel is not an exportable Vercel credential. `configured`, `checkoutReady`, and `paymentsAvailable` must remain false until runtime readiness; free beta remains usable independently. No live billing activation or charge is part of this release.

## Safety and data compatibility

- New recipient/billing tables are service-only, RLS enabled, with no anon/authenticated grants. Explicitly owned reports always take precedence over participant fallback; fallback is only for unowned legacy snapshots.
- The two shared Circle commercial functions dispatch to new helpers only for trusted service-role requests with both `x-dydd-app=sandbox2` and the exact server-verified `x-dydd-billing-project` marker. Non-Sandbox2 bodies remain the retained original behavior; forged anon headers do not confer access.
- Auth email routing retains signed original-Sandbox requests/defaults. Sandbox2 links remain fixed to Sandbox2, email-change is rejected, exact eligible recipients only, and old pre-invitation/application queue work cannot be released by inviting a recipient today.
- Bound, confirmed former recipients retain narrowly scoped account recovery/history after an owner-rate revocation; this does not allow new signup, application mail or renewed discount authority.
- Synthetic `.invalid`, `.example`, `.test` recipients are blocked before email-provider transport.
- Saved report previews retain the full official source/template/score payload and restrictive no-script CSP. A labelled keyboard/touch horizontal scroll region keeps print-format columns accessible on phones. They are HTML previews, not newly generated provider PDFs.

## Recovery and release

Use `node scripts/beta-release-guard.mjs after` to compare the retained authorized baseline; it protects nine other projects, 55 aliases and all eleven environment fingerprints, excluding only explicitly authorized keys. Never overwrite the baseline to suppress a discrepancy.

Release Sandbox2 first with `scripts/deploy-sandbox2.mjs`, then necessary owner updates with the owner's `scripts/deploy-owner-beta.mjs`. Both require exact pushed branch SHA/project/alias proofs. Do not force-push or mutate another checkout.

Known original rollback artifacts: Sandbox2 `5ca7034a079614fa8fc14b413ea9c61315f75b49` / `dpl_7VzkyXyYb7KKEJt7R3RBedPms9A4`; owner `3bf92eb5487cc07a3f0c76b78098410d6b8edae4` / `dpl_Dsb1kDVzM1XkHuuGYbT14fNVPgvC`. Rolling back to these pauses new beta UI/features without deleting records. Prefer a tested known-good beta release when retaining new access is required. Leave protective report RLS and additive tables in place; do not destructive-restore production. Shared Auth mail routes through Sandbox2: do not roll back before signed router support without a separately coordinated hook rollback.

Supabase authenticated backup metadata showed eight daily physical backups per database and PITR off. A real disposable network-none Postgres 17 restore of the new invitation table passed content hashes, RLS and ACL/write checks. Critical Scripture/Gathering workspace bytes were privately copied and hashed. This is **not** a full Auth/database/Storage/provider disaster restore, nor a timed RTO proof; daily snapshot RPO can approach one day. Database backups do not include Storage object bytes. New additive ledger schema is retained in migrations; no completed paid ledger exists from this task.

## Verification and honest remaining gates

Evidence and exact deployment receipts: `outputs/beta-readiness-20261219/`; billing internals: `outputs/beta-billing-implementation-20261219/`. Synthetic accounts/fixtures must be created by the safe non-sending fixture script, used only on pinned Sandbox2, then exactly cleaned; never substitute a real recipient. QA Chromium must retain normal web security (remove Sparticuz's `--disable-web-security`). For local owner actions use `localhost:3188`: Next canonicalizes 127.* to localhost, and its same-origin middleware correctly rejects mismatched origins.

Actual server-side synthetic Auth/verification/password/recovery, report ownership, saved progress, billing invariants and private-table denials are covered. Native owner actions are tested on an actual optimized loopback build against canonical Sandbox2; hosted owner remains SSO-protected for John's own walkthrough. Fresh real inbox/delivery, physical Safari/iOS, full multiperson production use, external PDF generation, completed hosted TEST payment/renewal and full-system restoration remain explicit acceptance gates. Three pre-existing legacy test harnesses are not green (CSS loader, obsolete DesignPD 403 expectation, Circle fixture missing required Personal); do not call the entire historic suite passed.
