# Completion retries and persistent module scenes

## Persistence path and correction

`CourseCompletionControls` flushes the existing `ReflectionSession` dirty answers and private reminders before asking `useCourseProgress.complete` to POST `complete-lesson`. The existing progress route enforces authentication, report eligibility, stable canonical IDs and sequential completion before upserting `passport_lesson_completions`; awards are synchronized afterwards. This change does not edit that route or its authorization.

The GET returns owner `reviewAllLessons`, but non-Gifts POST replies omit it. Previously replacing client state from that reply removed review availability immediately after completion. Merge partial success replies into current state (explicit returned values still win). Failed replies remain errors, never completion. A synchronous in-flight guard prevents duplicate completion requests. Retry intent is scoped to the current lesson, and assessment-required retries cannot advance prematurely. Already saved lessons still flush reflections before Next, but do not unnecessarily POST an existing completion again.

Assessment and Journey scene Continue previously reopened the module's first lesson, losing the selected previous/deep-linked/boundary lesson. Continue now opens the selected lesson. Held module arrivals expose eligible Previous/Next without requiring the reader first. Every assessment reader retains its selected full-opacity scene; Journey now keeps a selected-module background while reading. DesignID scene presentation is unchanged.

Journey and DesignPD native contour-map spots, and Fruitful/Gifts artwork spots, share the existing module selection and eligibility callbacks. Map spots do not save completion or use another progress store. Journey map selection explicitly enters a held scene even within the current module. Fruitful's shared station has separate course-ordered Welcome and What's Next targets.

## Owned files

- `components/course-progress.tsx`
- `components/assessment-course-navigator.tsx` (scene selection/navigation only; sibling owns reading-order edits)
- `components/journey-course-navigator.tsx` (scene selection/navigation/background only; sibling owns reading-order edits)
- `components/journey-course-navigator.module.css`
- `components/designpd-expedition.tsx`
- `components/fruitful-life-expedition.tsx`
- `components/spiritual-gifts-expedition.tsx`
- `components/trail-contour-map.tsx` / `.module.css`
- `components/trail-artwork-targets.tsx` / `.module.css` (new)
- `app/course-walkthrough.css` (full-opacity art and arrival pagination)
- `tests/course-scene-save-fixture.cjs` (new)
- `tests/course-scene-navigation-fixture.cjs` (new)
- `tests/reflection-lesson-boundary.mjs` (fixture starts with an incomplete lesson, rather than asserting redundant writes for already completed lessons)

No edits to trail-scene-details, canonical curriculum, response keys, access rules, APIs, learner records, or DesignID scenes. Shared-checkout sibling edits must be preserved. No commit, push or deployment performed.

## Verification commands

- `npm run typecheck`
- `node tests/course-scene-save-fixture.cjs`: actual shared React progress hook/controls in native Chromium, synthetic flush/progress transport. Checks reflection failure blocking completion; completion failure retention; retry-and-advance; metadata retention; completed Next without POST; checkbox retry saving in place. Loopback only.
- `node tests/course-scene-navigation-fixture.cjs`: actual assessment navigator, Fruitful map/scene and controls with canonical nineteen-lesson curriculum, synthetic reflection context/progress. Native map clicks, restored selection/close/reopen, boundary Next and arrival Previous at 1920/1280/768/390/320; every lesson and every Fruitful map target at phone width; no learner writes. Evidence in `tmp/course-scene-navigation-fixture`.
- `node tests/reflection-lesson-boundary.mjs`: existing actual ReflectionSession boundary/revision/failure/retry/reopen/navigation fixture, all five course slugs, local HTTP storage only. Evidence in `tmp/reflection-boundary`.
- `node tests/reflection-catalog.cjs`
- `node tests/reflection-current-activities.cjs`

These are isolated fixture checks, not signed-in hosted persistence or physical-device certification. Native Journey/DesignPD/Gifts full-course acceptance remains part of the parent's integrated review. No real learner writes or hosted verification were performed here.

## Local result

All listed commands passed. Fruitful navigation proof contains 29 entries: five viewport cases, all nineteen authored lessons, and five native map targets. The actual ReflectionSession boundary suite passed 18 cases across all five course slugs plus browser-history/Field Kit coverage. `git diff --check` passed. Final typecheck passed after the touch-target and arrival-action spacing adjustments.

Integrated continuation: see `docs/sandbox2-walkthrough-corrections-2026-12-09.md` for actual fixed-reader save-status layering, all-nine DesignID map targets, the real image camera, final release commands and verification limits.

Final integration additionally projects native Fruitful report eligibility on the existing Sandbox2-owner GET only. Missing-report owner preview uses read-only Next without completion POST; ordinary learner metadata and every server write authorization remain unchanged. See isolated route and first-lesson preview regression fixtures.
