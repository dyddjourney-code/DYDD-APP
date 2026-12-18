# Sandbox2 Passport ink rebuild — December 18, 2026

Explicit approval: all Passport artwork uses the approved style 3 ink stamps from
`outputs/passport-collection-20261218` in the workspace. Its earlier handoff says
“deferred”; John's subsequent implementation/deployment approval supersedes that.

## Implementation

- `lib/passport/ink-artwork.ts`: canonical title → exact individual style 3 PNG.
  All 21 approved originals copied byte-for-byte to `public/brand/passport-ink`.
  Courses and Niche Declared receive their own matched artwork, not reused marks.
- Closed book: one centered green front cover; no accompanying inside/back cover.
- First two numbered leaves: progression/earned/ahead guide and contents explaining
  Journey chapter milestones, additional reports, courses, primary reflections,
  and DesignPD as a derived report, never a separate assessment.
- Existing badge leaves follow. Two-page desktop, one-page ≤980px, original
  Previous/Open book/Next controls and native badge detail dialog retained.
- Multiply compositing blends the approved ivory-backed crops into warm paper;
  original pixels are preserved, not recut or regenerated.

## Preservation

Only Passport presentation files, new artwork/mapping, this documentation and
focused QA script change. Eligibility, saved progress, scoring, account/membership,
Stripe, assessment/report logic and original badge assets remain unchanged.
Pre-existing untracked outputs, tmp files, scene documentation and inspection
script are not included in this commit.

## Verification / release

`npm run typecheck`; `npm run build -- --webpack` (142 routes).
`node scripts/verify-passport-ink.mjs` uses existing owner session, GET-only browser
interception, exact 21 approved asset hashes and 1440/768/390/320px interaction
checks: cover, both intro leaves before badges, every available badge artwork,
all pagination, correct detail dialog, Escape, focus restoration, no overflow.
Primary reflection eligibility and distinct assessment/course awards checked with
existing `buildPassportBadges` without any DB mutations.

Evidence: `outputs/passport-rebuild-20261218/` local/hosted PNGs and QA JSON.
Deploy only via `node scripts/deploy-sandbox2.mjs` after scoped commit and push;
the route checks exact branch/project/remote SHA, alias and three protected projects.

## Authorized DYDD lettering correction

The first badge artwork is replaced byte-for-byte with the corrected style 3
`corrected/01-dydd-journey-started-style-3.png` (1254×1254): SHA256
`3e33428ae93fe0a607b5043410a119373c48f2c7a4ae0bda26a0cbe95d026a97`.
The existing public filename and historical `DYD Journey Started` award identity
remain stable. A presentation-only label adapter shows **DYDD Journey Started**
in the badge, accessible image text, introduction next marker, and detail dialog.
The Passport audit found no other standalone three-letter brand in visible copy;
internal names, mappings, migrations and award keys remain unchanged.
The QA manifest expectation now explicitly uses this corrected approved asset.
