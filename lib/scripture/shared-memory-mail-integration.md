# Memory Cards lifecycle bridge

Local implementation only. No provider calls, deployment, schema or configuration mutation.
Existing approved invitation/reminder subjects and bodies are unchanged.

## Required shared-worker wiring (owned by integration coordinator)

`lib/lifecycle/worker.ts` must import these from `@/lib/scripture/shared-memory-server`:

- `memoryLifecycleEligibility(context, recipient, now)`
- `submitMemoryLifecycleEmail(context, recipient, submit)`

Inside `lifecycleEligibility`, in the `context.kind === 'application'` branch,
when `deliveryContext.type === 'scripture_memory'`, return
`memoryLifecycleEligibility(context, job.email, now)`. Storage failures must throw
and retry, never turn into permission to send.

At the actual provider submission site, wrap **only** application jobs whose
`deliveryContext.type === 'scripture_memory'` with:

```ts
await submitMemoryLifecycleEmail(j.context.deliveryContext, j.email,
 () => sendResendEmail(j.context.senderInput))
```

The wrapper takes the same exclusive Storage lock used by all roster, acceptance,
challenge and preference mutations. It rechecks eligibility while holding that
lock through provider submission. This closes membership/removal races without
claiming that an already-authorized provider request can be recalled. SQL's
existing submission fence still owns global pauses/suppressions/leases. Do not
invoke the wrapper from inside an existing memory workspace mutation (nested
lock), or replace it with eligibility-only reads.

`queueMemoryEmail` is enqueue-only and does not use `sendApplicationEmail`'s
immediate-submit path. This keeps provider I/O outside the interactive route's
workspace lock. The worker must consume the existing application sender payload.

## Persistence and scopes

No new tables or migrations are required. Jobs use existing
`dydd_lifecycle_jobs` with `context.kind=application`, service category, and
`context.deliveryContext.type=scripture_memory`. The context records challenge,
member, owner, challenge revision, invitation generation, kind and expiry.
Workspace JSON v1 gains optional member `invitationRevision` and `reminders`
fields; missing legacy values mean generation 1/reminders allowed. Reinviting
increments generation and preserves the member's reminder preference.

Saving names/emails never queues mail or grants accepted membership. Only the
verified account matching the invited email may accept. Only owners queue saved
messages to explicit eligible recipients; only accepted members can change their
own reminder choice. The client submits current challenge revision and retains
request IDs across retry. Invitation business-event keys deduplicate clicks for
a current revision/generation; reminder keys also include UTC day. Revision
changes deliberately invalidate queued old copy. Queue receipts are not provider
acceptance or delivery claims.

Expiry is the earlier of challenge end and 23 hours after the original request.
Sandbox exact-address allowlisting remains enforced before queue insertion and
by the existing worker/transport guards. This implementation does not activate
sandbox delivery or register a provider webhook.

## Local evidence

- `node tests/shared-memory-mail.cjs` — pure in-memory queue/storage/transport
  fixtures; no real email or database mutation. Includes duplicate clicks,
  retries, acceptance/removal/reinvite, reminder preferences, stale revision,
  preview/disabled behavior, and final-send lock versus concurrent removal.
- `npx tsc --noEmit` — repository TypeScript check.
- Existing `scripts/verify-shared-memory-backend.cjs` queue mock updated for the
  new adapter; live isolated-database test intentionally not run in this task.
