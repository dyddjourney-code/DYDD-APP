# Sandbox2 only: final room-book and account navigation correction

Authorized branch `sandbox2/immersive-forest-2026-11-24`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, canonical https://dydd-online-school-sandbox-2.vercel.app. Baseline8488266. Release only using `scripts/deploy-sandbox2.mjs`. Original sandbox, production, private owner console and dedicated owner-review project/aliases remain protected.

## Books

Only the approved paperback/Bible pair on the station physical Discovery Map table remains. Its four approved paperback cover corners are unchanged: (790,647),(812,616),(677,612),(646,643) on1672x941 art. All added classroom, Field Kit and desk props removed, including their now-unused WebPs/CSS; no original room/background pixels changed. The station's existing localized overlay masks the old conflicting journal as before. Bible block16px (previous10), paperback6px; exposed right fore-edge page faces and lower cover lips are now explicit. Direct horizontal non-reflecting spine projection replaces the mirrored vertical binding transform. Paperback lettering remains the authentic supplied jacket raster, not substitute typography. Bible lettering is upright gold HOLY BIBLE. Renderer `scripts/render-reading-spines.py` reproduces the single retained object; native small-prop legibility is limited by scene resolution.

## Profile and journal

Anonymous `/profile` previously returned to the public scene review rather than an actual signin destination. It now opens real `/login?next=/profile`; authenticated requests still render the original server-composed HQ profile, Passport and account content. Anonymous `/field-kit` likewise preserves its real signin destination. Other course/arrival return behavior is unchanged.

The journal no longer decides to withhold its protected same-origin iframe solely from a cached client arrival status. The actual `/field-kit?journal=1` request validates the current cookie/provider user, with an explicit journal-only server check as well as the existing middleware gate. A real fast-document race was reproduced: the iframe finished before React hydration, so its original onLoad was missed and the spinner or denied signin document remained embedded. The journal now inspects an already-complete iframe at mount as well as subsequent loads, and wires each document only once. Failed/expired sessions fall back to honest signed-out review. Final visual review also found forest-wide important dark-room rules overriding the existing paper-journal ink/hide rules. Journal-only paper/ink overrides now keep the hidden duplicate hero hidden and restore legible dark text on cream; standalone Field Kit styling is untouched. No tokens are forwarded in URLs, no cross-host cookies, review-key auth, account creation/linking, production lookup or fake data. Genuine saved report/reflection readers and actions remain unchanged.

## Identity limit

The retained genuine QA learner session is NOT John's identity. Prior exact-email audit (`outputs/dydd-sandbox2-real-learner-2026-12-03/HANDOFF.md` in workspace) found no willoughby.john@gmail.com Auth account in either realm; established John profile/progress/DesignID owner-review records are a separate protected persona. This correction cannot and does not authorize a learner to read that persona. John can use the already-deployed protected review at https://dydd-sandbox2-owner-review.vercel.app/owner-review with Vercel owner login. The dedicated project was not modified. A real John browser session remains unavailable to this worker; do not claim its personal data was recovered or linked.

## Evidence

Workspace outputs/dydd-books-profile-journal-2026-12-03 contains before/after desktop/mobile scenes, actual native profile click, genuine retained-session journal, stale-guest-projection regression, cookie-removal denial, optimized build/types/access fixture and exact deployment/isolation receipts. Browser QA aborts non-read browser requests; ordinary provider refresh may renew the existing QA auth session. No email, submission, learner record creation, schema, RLS or provider configuration change.
