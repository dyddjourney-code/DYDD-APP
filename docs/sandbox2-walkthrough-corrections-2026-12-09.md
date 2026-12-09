# Sandbox2 walkthrough corrections — December 9

## Scope and preservation

Sandbox2 presentation and its shared client completion controls only. Canonical curriculum, source wording, IDs/order, audio, reflection keys, server write APIs, report/access policy and learner records are not edited. The progress GET adds one Sandbox2-owner-only eligibility boolean from the existing native report helper. The source preservation inventory checks 138 complete lesson objects, 36 scene mappings and protected audio/reflection files against the established source baseline. Sandbox1 is a read-only visual reference. Production, Sandbox1 and owner deployments remain protected by the guarded release script and full alias readbacks.

The exhaustive 30-row requirement matrix, exact SHA/deployment, local/hosted receipts, screenshots and motion sequences are in workspace `outputs/sandbox2-walkthrough-corrections-20261209/`. No real learner writes are part of browser acceptance: intercept every non-GET and **also** progress/reflection GETs, because legacy recovery/award reads can mutate metadata.

## Implementation

- Selected scene backgrounds remain full-opacity behind non-DesignID readers. DesignID's river scenery stays unchanged.
- Arrival Previous/eligible Next and scene Continue preserve the selected lesson. All five terrain maps have actual, eligibility-bound spots; overlapping transparent hit rectangles were replaced by circular main-spot targets, with the close Classroom/Launch labels separated; DesignID's nine scene stops retain their own mapping.
- `lesson-reading-review.css` restores boxed focus, source-reference 210px single/176px duo companion portraits (198/158px phone), a readable separate green listening box and off-color reflection surfaces.
- The old forest blanket `display:none` suppressed original Gifts/other lesson illustrations. Explicit reader visibility restores them. Art precedes prose, floats right on desktop and remains complete on phones. `.readable-lesson-body` was a grid formatting context: change it to block and remove inner prose caps so text genuinely flows beneath artwork rather than remaining a narrow column.
- The actual shared reflection error/retry paragraph is outside the fixed scene reader. A normal inline error was behind that reader, making its retry appear unreachable. The existing paragraph is now above the scene, without changing flush, revision, retry or server-write semantics. Native acceptance hit-tests controls before input, so an occluded retry cannot falsely pass by clicking Close underneath.
- Native Fruitful owner preview can reach teaching without having a completed report, while completion POST correctly requires report evidence. The progress GET now projects that existing eligibility as `completionAllowed`; a missing-report owner gets read-only Next from the first lesson, preserving teaching access without issuing a completion POST that would fail/retry forever. The real report helper is reused, including native self-only/360/legacy evidence; generic insight-card connection is not treated as eligibility. Ordinary learner metadata and all write authorization stay unchanged.
- Fruitful owner review without a completed report now receives the existing report eligibility as `completionAllowed:false`; it offers read-only Next instead of repeatedly attempting an ineligible completion. This projects existing eligibility only: POST enforcement and ordinary learner behavior stay unchanged. A mocked route regression checks missing/ready reports without database access.
- Progress success replies are partial: preserve existing owner-review metadata rather than replacing it. Completion remains failure-aware and guarded against duplicate in-flight requests. Already completed Next still flushes reflections but does not repost the existing completion. Retry intent belongs to its current lesson and honors assessment restrictions.
- Classroom lamps flicker independently; butterflies have anatomical wing/body artwork and uneven flutter. Hub blob wings and classroom line steam were removed too. Scene smoke/steam uses diffuse transparent vapour, fruit uses approved painted source art, and foliage uses source-silhouette texture cutouts, not circular moving scene windows. Black ants, tree engraving, hut book pigments/plant motion and subtle water are source-registered.
- Gifts' cropped deep-jungle scene supports actual touch/pointer dragging plus accessible directional/reset buttons. Camera offsets move source art and the registered book/nature canvas equally. This camera state is local presentation only.
- Scene-book pages/covers and their enlarged dialogs explicitly own their ink. Integrated QA caught forest light-ink rules overriding cream dialog text even though isolated scene composites looked correct; the final scoped color rules correct that leak.

## Verification and release

Use the repository's actual production build; the dependency-symlink development server can fail middleware eval/CSS loading and is not an acceptance surface:

```sh
npm run build -- --webpack
npm run typecheck
VERCEL_PROJECT_PRODUCTION_URL=dydd-online-school-sandbox-2.vercel.app npm run start -- --port 3158
node tests/course-progress-review-readonly.cjs
node tests/course-scene-save-fixture.cjs
node tests/course-scene-navigation-fixture.cjs
node tests/reflection-lesson-boundary.mjs
TW_WRITE_SOURCE_EVIDENCE=0 node scripts/verify-trail-world-20261209.mjs --static
node scripts/verify-sandbox2-walkthrough-persistence.mjs
node scripts/verify-sandbox2-walkthrough-maps.mjs
WR_AUDIO=1 node scripts/verify-sandbox2-walkthrough-readers.mjs
```

The last three tools accept `TW_BASE=https://dydd-online-school-sandbox-2.vercel.app` only for hosted acceptance (`WR_OUT` selects evidence output). Readers accept `WR_TRAILS` / `WR_WIDTHS` for resumable targeted checks. Motion capture tools and their raw sequences are retained beside the evidence. Wait for hydrated enabled controls, decoded images and fonts rather than network idle on audio streams. Review screenshots and actual motion frames, not DOM counts alone.

Set the existing John Git author, stage only the scoped implementation/test/docs/assets, commit and push the Sandbox2 branch. Run **only** `node scripts/deploy-sandbox2.mjs`. Verify exact commit/project/canonical alias and compare all protected target IDs plus complete alias metadata before/after, then repeat critical reader/map/persistence/motion checks on the canonical host. No other deployment/alias mutation is authorized.

## Limits

Cached approved owner access and native Chromium desktop/touch emulation, not physical Safari/device certification. Persistence checks run actual components with synthetic in-memory transports; they prove failure/retry/reopen/navigation behavior but are **not real signed-in database save verification**. No assessment submissions, accounts, email, billing, scoring or learner-record writes are used. Do not imply that fixture completion/report values are genuine learner results.
