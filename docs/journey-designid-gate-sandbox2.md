# Sandbox2 Journey DesignID prerequisite

Scope: only `sandbox2OwnerRuntime()` and `discover-your-divine-design`.
The stable boundary is `identity-assessment-time-designid`; all preceding lessons
and the assessment lesson retain their completion behavior. Later lessons require
an owned saved DesignID result passing existing `savedAssessmentComplete` plus at
least one finite saved reflection points value. Numeric historical strings and zero
are valid numbers; blanks, null, booleans, NaN, Infinity and unrelated metadata are
not scores. Native and retained historical completed results count, including a
valid older result alongside an unfinished retake. No scoring/evidence mutation.

GET and successful POST expose `journeyAssessmentRequired`,
`journeyAssessmentComplete`, `journeyAssessmentLessonSlug` and
`journeyAssessmentSnapshotId`. The client cannot visit/complete later lessons via
prior completion or legacy completion without this server evidence. The assessment
lesson remains visitable as the navigator's fallback even when sequential progress
is incomplete. Navigator active/fallback routing is maintained separately.

The API applies the prerequisite before legacy/sequential bypass and before a
completion write, including explicit niche declaration. Existing completion rows
are retained and reported unchanged. Real evidence comes only from
`getAssessmentSnapshotsForUser` for the authenticated actor, never request bodies,
browser positions or preview results. Other deployments/courses are unchanged.

Explicit owner/demo/anonymous teaching review can browse without creating a saved
assessment. Sandbox2 Journey demo progress is empty/read-only; POST refuses before
preview storage dispatch. Real owner review can browse gated lessons without
completing them. Existing Spiritual Gifts introduction gate is unchanged.

Verification (no network/database writes):

- `node tests/journey-designid-gate.cjs`
- `node tests/journey-designid-gate-route.cjs`
- `node tests/journey-designid-gate-client.cjs`
- `npm run typecheck`

The older Gifts/review route fixture scripts currently need an anonymous-review
mock: otherwise Next `headers()` throws outside request scope before exercising
their route assertions. They were not modified by this change.
