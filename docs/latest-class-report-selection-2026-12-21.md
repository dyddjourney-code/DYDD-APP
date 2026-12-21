# Classroom latest-report contract

Scope: Sandbox2 application only. No schema, assessment scores, report dates, ownership,
notifications, or historical rows are changed by this implementation.

## Selection

- `lib/assessments/snapshot-order.ts` defines completion time as a valid saved
  `source_submitted_at`, otherwise `created_at`. Newest completion wins, then
  newest creation, then descending ID for deterministic exact ties. Input arrays
  are copied before sorting. A later import date does not promote an old run.
- `latestByAssessment` no longer assumes PostgreSQL happened to return the right
  order. PostgreSQL sorting a nullable source timestamp before creation time is
  not equivalent to comparing each row's effective completion timestamp.
- `courseAssessmentReport` retains the complete owned `all` list, but projects
  one latest eligible completed report per assessment into `latest`. It uses
  existing completion contracts, including owned-session evidence for Fruitful
  Life 360; drafts/pending/failed attempts do not displace completed reports.
  Legacy Pathways has no such scored-completion contract and retains its
  chronological latest selection rather than being silently removed.
- Source `reportPayload` is a readable fallback for saved insight/detail fields.
  Existing summary/profileLanguage/scores/direct-field precedence is unchanged;
  no missing field is filled from an older report or an example participant.

## Actual consumers

| Consumer | Saved learner-data path |
| --- | --- |
| `/courses/designid-foundations` | owned loader → completed class projection → `buildDesignIdContext` → every authored/personalized lesson module |
| `/courses/designpd-alignment` | owned loader → completed class projection → saved PD tendencies/detail insights; same projection provides saved ID matrix |
| `/courses/spiritual-gifts-service` | completed class projection → five ranked insights; independent `spiritualGiftsCourseState` uses the same ordering/completion policy |
| `/courses/fruitlife-360-formation` | class projection uses existing live owned session/legacy completion eligibility; no report means existing prerequisite redirect |
| `/journey` | existing latest-completed ID/Gifts selection now shares the same comparator; feeds ID/Gifts snapshot HTML, reflection names and capacity scores |
| `/courses/report/[trail]` | existing course eligibility sorts with the same comparator, so “Open my report” agrees with the lesson projection |
| `/learn/...` | existing `canonicalLessonRoute` redirects to those same canonical course pages; no second historical personalization path |

Changing reflection-writing rounds does not change teaching data selection. Historical
writing/source metadata, prior reports, and artifact links are not rewritten.

## Verification

`node scripts/verify-class-latest-20261221.cjs` runs synthetic regressions for every
assessment type, unsorted inputs, source-null/invalid timestamps, newer import
creation, exact ties, drafts, native derived PD, missing results, full retained
history and payload-only fields with direct-field precedence.

Optional private live verification:

`node scripts/verify-class-latest-20261221.cjs --live <private-config.json>`

Private config supplies the exact existing user ID/email and expected ID/Gifts
values. The harness loads the **actual TypeScript server pages/modules**, supplying
only the Auth boundary from trusted existing admin `getUserById` and tagging React
components to inspect their real server-projected props. Existing membership,
prerequisite and report selection logic runs. The network adapter refuses every
non-GET request, and all active snapshot rows must remain deep-equal before/after.
It checks direct and Journey DesignID lessons, PD/Gifts lesson props, Journey
snapshot data, independent Gifts state, all report openers and old lesson redirects.
The selected ID/PD full source-template HTML must be populated with the saved
identity/tendencies, and the artifact ownership helper must deny a different user.
It is not an authenticated hosted browser session or recipient-device visual QA.
Participant fixtures, raw snapshots, and readback receipts stay outside Git.

The existing DesignPD workbook-derived engine is not changed or invoked to save a
new report. Private matching evidence compares the retained PD movement, scores,
tendencies and identity with the actual selected ID; this does not assert a
new per-snapshot source-link field on legacy imports that never had one.
