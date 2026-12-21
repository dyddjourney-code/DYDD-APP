# Sandbox2 automatic existing reports — 2026-12-21

Scope: Sandbox2 admitted beta recipients; exact trusted confirmed email, not name/Gmail aliases/editable metadata. Original Sandbox and Sandbox2 share Auth/data (`atemrshtshxoqnuevvqu`); historical production reports live in `laojrzlqbkmirzcbcnyw`.

On normal authenticated report loads, `importVerifiedHistory` verifies target Auth and a nonrevoked recipient-bound redeemed Sandbox2 invitation, then reads ONLY that exact participant's saved source snapshots. If the source participant is already owned, the source Auth owner must also have that same confirmed email. Conflicting owners fail closed. Unowned legacy participants use the target's verified exact email claim. Paginated source reads are server-only and time bounded. A production source service credential is encrypted in the Sandbox2 Vercel project's production environment ONLY (`DYDD_HISTORY_SOURCE_SERVICE_ROLE_KEY`), never public/browser code. This is a privileged server credential; do not export it to clients or other projects.

Atomic service-role-only invoker RPC `dydd_s2_import_verified_history` rechecks the target confirmed identity and recipient grant, serializes each recipient, and copies missing report IDs only. Existing participant IDs can be retained for an existing account; source report IDs, scores/full payloads, timestamps and response provenance are retained. Existing local reports are never overwritten. Ownership conflicts roll back. Report-ready lifecycle events for newly copied IDs are consumed in the SAME transaction: no historical notification/backfill. No new scores/report generation, invitation, email or production write. Failures leave existing local reports available and retry on a subsequent page load.

The Auth lookup requires one private non-exposed narrowly scoped SECURITY DEFINER boolean helper; PUBLIC/anon/authenticated have no execution or schema access. Public import RPC is SECURITY INVOKER, service_role-only. No RLS policy is loosened. Legacy local participant claiming now independently verifies trusted confirmed Auth email before exact-email claim.

## Verification

- `node tests/verified-history.cjs`: runtime/key/confirmed identity/anonymous/grant/source-owner/foreign-report boundaries.
- `node scripts/verified-history-admin-20261221.cjs`: live Heather replay twice inserts0; all19 live snapshots unchanged; incorrect recipient and anon denied; authenticated EXECUTE denied; new-report insertion rehearsed in rollback-only transaction inserts1 then leaves live data unchanged.
- `node scripts/verify-history-runtime-20261221.cjs`: actual server module, trusted target+source Auth, source lookup and RPC pass; uninvited account does not access source.
- `npm run typecheck`; `npm run build -- --webpack`.
- Management API security advisor saved privately in outputs; inspect new-object findings.

## Original sandbox owner navigation / actual tester count

Original: https://dydd-online-school-sandbox.vercel.app
Owner's preserved old Circles: https://dydd-online-school-sandbox.vercel.app/camp-circle/saved
Alternatively My Circles → “Open my old sandbox Circles”. Requires the existing verified owner/admin login; this opens saved `preview_scope=new`, not ordinary email-owned Operations. Three preserved old Circles are not migrated by report linking.

Shared sandbox Auth inventory contains **four accounts**: John (two exact addresses), Heather (Dec21), and one synthetic QA account. Thus there are NOT 2–3 additional original testers in this actual sandbox Auth database. Production has additional real accounts, but that does not prove original-sandbox participation. Candidate original testers must be distinguished from production account history, not guessed or bulk copied. Exact-email production inventory is stored in private outputs.

## Limitations

Automatic import is deployed to Sandbox2 only. Once copied, private owned rows are available in either sandbox because the DB/Auth are shared, but Sandbox1 itself does not trigger new cross-database imports. Only an already redeemed nonrevoked Sandbox2 beta invitation authorizes the automatic bridge; this feature sends no invitations. No active production Fruit360 workflows/memberships/progress/PDF regeneration are migrated. Browser acceptance on a real recipient device is separate from server/SQL functional verification. Original source records remain read-only and unchanged.

Independent review found no direct disclosure/notification path, and highlighted legacy unowned destination rows, duplicate logical provenance and orphaned user-owned source reports. The implementation now accepts legitimate local participant-owned/unowned existing snapshots without taking foreign rows; skips same-owner duplicate logical provenance rather than overwriting; and includes source-owned orphan snapshots when a verified exact-email source participant identifies their owner. Source accounts with no exact-email participant cannot be discovered without a broader Auth-email lookup and remain unsupported. Current source inventory checks are recorded separately.

Source orphan inventory: two orphan reports, both owned by `dyddjourney@gmail.com`, which has a same-owner exact-email participant; these are covered by the implemented owner-orphan query. Rollback-only fixtures also verify both unowned local existing snapshots and duplicate logical provenance replay without new inserts. Real source accounts with report history and no exact-email participant were not observed in the checked inventory.
