# Camp Circles visual revision — Sandbox2 only

## Scope

Root `/camp-circle` introduction only. My Circles behavior, auth, email, billing operations, schema, other routes, and full guide gates remain unchanged. Beta invitations remain deferred. The parent agent owns Telegram delivery.

Applied `design-taste-frontend` skill with the user's existing brand/artwork/palette taking precedence over generic defaults. No new dependencies.

## Source and visual contracts

- Exact **Field Notes** memory-card palette comes from `components/memory-experience.module.css`, selector `.experience[data-palette=fieldnotes]`: surface `#eee8d9`, panel `#e1dbc9`, text `#2c3c2f`, quiet `#5e6654`, line `#a3aa93`, accent `#745524`, card `#294c3e`, cardtext `#fff7e5`, cardmuted `#dfd2ac`. It is not a newly guessed forest palette.
- Existing Camp Circles plateau, flame, river mask/texture are reused without modifying original artwork bytes. A single aspect-registered plane keeps the cutouts registered while the scene is cropped. Smoke/fire/river use only transform/opacity; reduced motion stops them and removes smoke. The source opening clearing is preserved.
- Screenshot carousel removed. `CircleVisualProof` provides interactive group progress and DesignID overlap. **Example group** is visible in both views. All displayed identities/progress/allocations are invented presentation data, authorized for this revision. No private records or API-derived account data are used.
- All eight session titles come from the real facilitator playbook. Example lesson counts are explicitly examples, not actual learner progress. Progress means completion of assigned lessons, not attendance or reflection sharing.
- DesignID's actual reflection keys/names are imported from `coupleReflections`. Every example person's four allocations total100, each within0–60, matching the canonical contract. The radar and adjacent point bars use these same values. Group illustration does not change the current workspace's sharing/access capabilities or claim that its exact presentation exists there.
- Readable **8 session guides** preview shows the actual Session1 title and the first real preparation section; its reading dialog exposes the first two `guideContent.sessionOne.prepare` sections verbatim. It replaces the previous preparation-only “Begin with grace” sample and cropped guide screenshot. Full guide bodies remain server-only/gated; only this bounded sample is serialized.
- Contact/Privacy/Terms support footer omitted only when pathname equals `/camp-circle`. Other Circle routes retain it. Root's concise privacy disclosure remains; transaction disclosures and original purchase/subscription controls are unchanged.
- Purchase/subscription/error styles are scoped through the root introduction, including legacy global `!important` theme conflicts. No billing code or APIs are changed. Active status, failure, retry, and nested cancellation Keep/Escape are tested without confirming cancellation or making a payment.

## Verification

Use `node scripts/verify-camp-circle-visual-revision.mjs` against local3167, then set `CAMP_CIRCLES_BASE=https://dydd-online-school-sandbox-2.vercel.app` for hosted. It checks1440/768/390/320, source Session1 reading, live React comparison controls, contrast, overflow, source-footer removal, purchase active/failure states, nested cancellation Keep and reduced motion. All non-read browser requests are blocked; account access/subscription fixtures exist only in browser memory. No real account or Circle records are published.

Use `node scripts/verify-camp-circle-protected.mjs before` before push/deployment and `after` after release; captures every non-Sandbox2 project's targets and complete aliases. Deploy only with guarded `scripts/deploy-sandbox2.mjs`. Evidence belongs in `outputs/camp-circles-visual-revision-20261217/` and a durable workspace copy.

Tests are Chromium emulation, not physical iOS/Safari. Actual checkout fulfillment, subscription mutation, invitations/emails, and real learner operations are not actuated.
