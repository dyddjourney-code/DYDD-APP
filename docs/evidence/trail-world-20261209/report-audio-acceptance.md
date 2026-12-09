# Saved reports and original audio — 2026-12-09

Reusable read-only acceptance: `scripts/verify-trail-reports-audio-20261209.mjs`.

```sh
TW_BASE=http://localhost:3158 node scripts/verify-trail-reports-audio-20261209.mjs
TW_BASE=https://dydd-online-school-sandbox-2.vercel.app node scripts/verify-trail-reports-audio-20261209.mjs
```

Only these two exact origins are accepted. The script uses one Chromium browser, one page, and the approved cached owner cookie jar; it does not send authentication email, create identities, or explicitly invoke token refresh. Ordinary server auth middleware may renew the existing session. Credentials/cookies and signed storage query strings are not emitted. Signed storage paths are recorded only without the bearer-token query. Outputs are outside the repository under `/home/openclaw/.openclaw/workspace/outputs/trail-world-20261209/{local,hosted}/report-audio/`.

## Safety boundary

Every browser non-GET is intercepted. All `course-progress` and `course-reflections` GETs are intercepted, including the legacy GET paths that can create/recover state. Their displayed UI state is a clearly synthetic read-only fixture, not evidence of actual saved checklist/reflection state. Prefetch is suppressed. Artifact download GETs are allowed only with `view=snapshot`; all PDF recovery/full-download and generation routes are blocked. No assessment form is submitted.

The four `/courses/report/{trail}` selectors are genuine authenticated server GETs, followed manually only to this Sandbox2 origin or Supabase signed existing-storage objects. Local HTTP uses Node's direct HTTP transport to bypass the environment-wide outbound proxy; remote requests use the environment proxy. Existing archived PDF bytes are checked and hashed in memory, not regenerated or saved. Auth cookies are sent only to the exact application origin, never to storage. Original external image/media bytes are bridged through Node when browser proxy transport requires it; no replacement audio is supplied.

## What the harness observes

- Completed learner arrival redirects to actual courses, rather than an assessment prelude.
- Genuine owner-selected saved report redirects, content types, byte lengths and SHA-256 hashes.
- Trail-card / FieldKit anchor inventory and visible native link clicks.
- Native report-book anchor clicks after selecting the authored report scene by its lesson deep link in DesignID and DesignPD. The resulting request must target the genuine `/courses/report/{trail}` selector.
- One source-selected authored companion-audio lesson in each of five trails. The actual Chromium play control is clicked with a mouse; `paused === false` and increasing `currentTime` are required. No `audio.play()` call is used. Continue is retried natively up to three times if scene hydration replaces the DOM node or the reader has not activated; each retry reacquires the real control and waits for visible original lesson audio.

Canonical Fruitful Life route ID is `fruitlife-360`, not `fruitful-life` (per `lib/trails/catalog.ts`).

## Limits

Only the approved owner account is exercised. This is observational ownership routing, not a second-user or cross-owner authorization test. If that owner lacks a completed eligible report, the unavailable state and non-bypass are recorded honestly; no report or completion is fabricated. Only five representative audio lessons are tested, not the full audio catalog. Clock advancement verifies browser decoding/playback, not physical speaker output. FieldKit full-PDF generation/recovery and downloads requiring regeneration are deliberately untested. Hosted acceptance must be run separately after the parent deploys; local results do not imply hosted success.

A failed independent audio case can be rerun without re-downloading successful report artifacts or reopening other trails:

```sh
TW_BASE=http://localhost:3158 TW_RETRY_AUDIO=fruitlife-360 node scripts/verify-trail-reports-audio-20261209.mjs
```

Retry mode requires the existing same-origin JSON receipt, preserves prior independent results, replaces only the named audio case, and records the previous receipt timestamp and retry scope. It does not turn failed cases into passes without actually repeating native playback.

## Latest local result

Final local receipt: **PARTIAL**, 2026-12-09T19:08:20.711Z (exit 2); the JSON receipt in the output directory is authoritative. The completed representative run verified native playback/clock advancement in all five trails with no browser JavaScript errors. Genuine archived DesignID, DesignPD, and Spiritual Gifts PDFs were returned by the authenticated report selectors. The cached owner has no eligible saved Fruitful Life report via the new selector; this absence also prevents observing a completed-learner Fruitful Life arrival bypass with that identity. The harness distinguishes this coverage gap as `PARTIAL` (exit 2), rather than fabricating a completed report or declaring a product failure.

### Final native audio receipts

| Trail | Authored lesson | Clock before → after | Result |
| --- | --- | --- | --- |
| journey | `welcome-and-orientation-welcome-to-discover-your-divine-design-2` | 0.209 → 1.619 s | PASS |
| designid | `welcome-to-designid` | 0.207 → 1.611 s | PASS |
| designpd | `welcome-to-designpd` | 0.222 → 1.626 s | PASS |
| spiritual-gifts | `welcome-to-spiritual-gifts` | 0.218 → 1.627 s | PASS |
| fruitlife-360 | `welcome-to-fruitlife-360` | 0.221 → 1.628 s | PASS |

Final receipt contains 4 native link-click receipts (including both design report-book selectors), 112 blocked/prefetch safety receipts, and 0 browser JavaScript errors. Four audio cases are retained from the full run; Fruitful Life was rerun after a detached native Continue node during hydration. Its retry passed real playback. No failure is concealed by the coverage status: the sole remaining gap is the owner’s missing eligible Fruitful Life report and therefore its unobservable completed-learner arrival bypass. Hosted remains unrun by this child.
