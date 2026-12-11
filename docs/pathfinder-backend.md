# Pathfinder private persistence (Sandbox2)

Applied additive migration `20261211162740_pathfinder_private_declarations.sql` to Sandbox2 Supabase project `atemrshtshxoqnuevvqu` on 2026-12-11, using the Supabase Management database/query endpoint. Existing schema was inspected first; no Pathfinder tables existed. Existing reflection and learner tables were not modified.

Runtime requests use `createSupabaseServerClient` and authenticated cookies with `auth.getUser()`. No service-role client or owner-preview override exists in this API. Both GET queries explicitly filter user_id and table RLS independently enforces auth.uid ownership. Anonymous clients have no grants. Captured sources are copies only; no reflection/progress/awards writes occur.

Tables: `public.pathfinder_declarations`, `public.pathfinder_versions`. Both have RLS enabled and owner-only SELECT policies. Authenticated roles receive SELECT only, not INSERT/UPDATE/DELETE. The narrow `public.pathfinder_save` RPC is SECURITY DEFINER deliberately: granting direct table writes would permit bypassing revision rules/history immutability. It uses an empty search_path, qualified objects, derives the owner exclusively from auth.uid(), checks owner on every lookup/update, rejects anonymous invocation, and has EXECUTE revoked from PUBLIC/anon. No owner input is accepted. This is an explicit reviewed exception to the preferred SECURITY INVOKER pattern.

RPC serializes writes per authenticated owner with a transaction advisory lock. One transaction checks mutation retries, checks the expected revision, writes current document and appends an immutable snapshot. Cross-owner ID collisions return null rather than disclosing content. Reusing a mutation ID with different input is rejected; exact retries return the original snapshot even after subsequent saves. Versions cannot be changed through authenticated direct access. Archive/restore append new revisions; they do not delete history. Auth deletion cascades private rows for account cleanup.

Credentials used, never logged: runtime `.env.local` anon/service-role configuration for isolated test clients; stored `dydd-online-school-sandbox.json` to verify sandbox project ref; stored `supabase-project.json` management token for sandbox SQL. The unrelated DPG project itself was not changed. Test service-role is used only to create/delete isolated identities; production endpoint does not use it.

Verification:

- `node tests/pathfinder/validation.mjs`
- `PATHFINDER_LIVE_TEST=1 node tests/pathfinder/persistence.mjs` — hardcoded Sandbox2 hostname guard. Creates two temporary `example.invalid` identities, performs real authenticated persistence/isolation/anonymous-denial/concurrency/archive/restore/idempotency/history checks, deletes identities in finally (private rows cascade).
- `npx tsc --noEmit` (whole repo; concurrent frontend work may temporarily affect this).

Payload limits and exact interface are in `pathfinder-api-contract.md`. Direct RPC validates JSON object/size and identity/revisions, while the HTTP endpoint validates the complete document structure. SQL migration is intentionally one-time; it does not use DROP or change existing policies/tables. No deployment or commit performed by backend worker.
