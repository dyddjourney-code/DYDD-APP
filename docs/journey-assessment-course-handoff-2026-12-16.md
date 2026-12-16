# Sandbox2 Journey assessment → course → Journey

Authorized target: `dydd-online-school-sandbox-2` only, base `93dc358`.

## Behavior and source policy

- DesignID and Spiritual Gifts each require a completed **owned** assessment and the corresponding completed teaching course before advancing past that Journey's Assessment Time boundary. The progress API independently enforces both boundaries, including previously saved/legacy progress and declaration attempts; owner content-only review cannot save progress.
- Latest means descending valid completion date (`source_submitted_at`, otherwise `created_at`), ignoring incomplete/draft/failed results. Equal completion dates use created-at then stable ID order. An incomplete retake does not replace a completed result. Assessment and course are independent evidence; an existing completed course/legacy completion counts, partial teaching resumes, no mandatory retake.
- Journey walkthrough, Journey-origin course personalization, and linked saved reports use that same latest completed assessment. Saved reflection-round source metadata and historical answers remain unchanged: these are provenance for earlier writing, not a reason to silently display an older report as current. The displayed assessment date identifies the result being used.
- New Gifts prep lesson has a new stable slug `gifts-assessment-time-spiritual-gifts`, inserted third before existing Unpack. Existing lesson/response IDs are unchanged. Previous complete Journey checklists remain complete when this lesson is inserted; persisted badges are never revoked or rewritten.
- Journey classroom shows a saved dated result, saved-report link, and resume-course CTA when a result exists. Already finished courses return straight to the correct Journey unpack lesson. Without a result, Start assessment opens the assessment as a full page so its post-save course navigation cannot become trapped in an iframe.
- Only the whitelisted `from=journey` navigation context is accepted; no caller redirect URL. Successful submission starts the first course lesson. Course context survives lesson changes/refresh; finished teaching returns to DesignID Lens or Spiritual Gifts Unpack. Ordinary assessment redirects remain intact.
- Gifts first two lessons and prep have no personal snapshot. Unpack has heading/date/top-five ranked names without scores/numbers and one View Snapshot control. Later Gifts lessons have one compact linked date line. Modal embeds the existing authenticated artifact `view=snapshot` endpoint unchanged, with native dialog focus trapping, focus restore, close/Escape, and mobile sizing. No reconstructed replacement report or new-tab snapshot.

## Gifts preparation source

Public source read: https://www.discoverdivine.design/spiritual-gifts-test (2026-12-16). New prep follows DesignID’s three-step structure but uses gifts-specific themes: Spirit-empowered service, biblical grounding, Top 5 / Top 3 exploration, prayerful discernment, trusted community, and growth through practice. No instrument/scoring changes.

## Validation boundaries

No test assessment submission, learner progress write, report recovery, email, or production customer change is authorized or performed. Regression tests use in-memory mocks. Browser personalization/modal tests use explicit fixtures and intercepted artifact HTML, separately from real hosted anonymous course checks. Temporary visual fixture route must not ship.

## Verification / release evidence

- Webpack production build and TypeScript passed; final clean rebuild excludes all temporary fixture routes.
- 31 local browser cases passed at 1920/1280/768/390/320: actual Journey prep visibility and actual modal component fixture, unnumbered ordered top five, date, one control, exact artifact iframe, close/Escape from iframe/focus restore, mobile bounds/no overflow, ordinary Gifts course smoke. No runtime errors/write requests. Artifact HTML was intercepted synthetic content, not an authenticated learner report.
- Visual review caught an inherited pale modal heading; corrected scoped summary/modal heading colors and verified computed dark green on desktop1280 and phone390. Corrected screenshots: `outputs/journey-assessment-course-2026-12-16/browser/modal-contrast-corrected-{1280,390}.png`.
- Relevant source/server/client/return/ownership/Passport/environment/scoring regressions pass (see local `regressions.json`). Existing broad legacy fixture limits: `course-card-origins.cjs` cannot load CSS modules; `course-scene-navigation-fixture.cjs` assumes TSX-only dependency resolution and a Next navigation context; `journey-dec10-source.cjs` expects previously retired Story CARE content. These files/source behaviors are unchanged by this release.
- Protected baseline: all 9 non-Sandbox2 projects and 59 aliases captured read-only; post-release equality guard required.
- Deployment exact SHA/project/canonical alias receipt: `.vercel/sandbox2-last-deployment.json` (written by documented `scripts/deploy-sandbox2.mjs`); post-release guard and hosted browser evidence saved under local outputs.

