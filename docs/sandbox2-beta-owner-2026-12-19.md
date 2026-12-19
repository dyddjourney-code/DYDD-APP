# Sandbox2 access in the existing owner console

Private existing console only: `/owner/guest-access?beta_target=sandbox2` (also linked from Command Center → Accounts). Published app remains the other target; existing lifetime codes and assessment passes are unchanged.

- Choose **Volunteer Beta Tester**, then **Sandbox2**. Enter the exact recipient email/name and create the invitation. Creation does not send email or create an Auth account.
- Free Sandbox2 beta/family personal all-access includes My Circles. Ownership, verified identity and assessment prerequisites remain mandatory. It does not grant administrator privileges or access to the published app/original sandbox.
- Copy the canonical registration link. The recipient must use the invited exact email, verify it and use ordinary password sign-in. Activation is bound to that verified account. Existing sandbox accounts keep the same shared Sandbox1/Sandbox2 password.
- **Send Sandbox2 invitation** is separate and explicit. Provider acceptance is not inbox delivery. Unused invitations can be revoked; earned access and saved work are not silently removed by the unused-invitation control.
- **Owner-selected base rate** approves an exact recipient email (new or existing account), with a private reason of 8–500 characters. The recipient verifies that exact email; it authorizes the next eligible TEST checkout at $2.99/month or $29.99/year. It does not create free access, include My Circles, rewrite an existing subscription, or remove an independent free grant. No public coupon entry.
- Standard new base is $4.99/month or $49.99/year. My Circles remains separate: $9.99/month, $4.99/month at ten qualifying paying people in the owner's Circles, free at twenty; free members are not qualifying paid participants.

The console's existing ALL-deployment Vercel Authentication perimeter is retained with zero bypass grants; no learner-facing console or browser-side provider secret is introduced. A dedicated encrypted server-only key authorizes the fixed Sandbox2 backend destination, never a caller URL. The backend independently pins the Sandbox2 project/database. Private-console authority maps to the existing confirmed Sandbox2 owner for discount audit, consistent with the existing console's perimeter-based actor model; it is not a new requester-specific Supabase session.

No real invitations, email or charges were sent during development. Live billing activation is separate from this TEST implementation and must not be inferred from catalog creation.
