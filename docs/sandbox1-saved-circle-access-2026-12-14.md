# Original Sandbox: old Circle access

Original host: https://dydd-online-school-sandbox.vercel.app

The three saved John owner-review Circles remain under `preview_scope=new`, not
under his email account's `user_id`. A successful account login therefore cannot
make them appear in the ordinary account Operations list. The newer Operations
workspace had also replaced the original saved-plan/Data workspace in review.

- `/camp-circle/saved` authenticates with `getUser`, requires confirmed email and
  the existing admin allowlist, and opens the established `new` review scope.
- Anonymous visitors go to password signin with the saved route retained as next.
- Nonowners/unconfirmed identities are denied; production returns 404.
- Signed-in sandbox owners see “Open my old sandbox Circles” on My Circles.
- Server-validated existing review routes render the retained original saved-plan
  workspace. Account Operations remain unchanged. No ownership/membership/data
  migrations or auth/billing/email settings change.

Checks: `node tests/saved-circle-access.cjs`, `node tests/circle-operations.cjs`,
`npm run build`; read-only hosted QA `node scripts/saved-circle-hosted-readonly.mjs`.
This deliberately does not mint a session, reset a password, or test John's password.
If his browser has no account session, he must use his existing sandbox password.
