# DesignPD held-arrival implementation — local only

## Preserved contract

Eight canonical modules and 23 authored lessons remain in `lib/courses/designpd-alignment.ts`, untouched. The existing navigator still owns original lesson/body/image/audio/reflection IDs, `useCourseProgress`, `useReflectionPosition`, unlock rules, pagination, completion and report access. DesignPD adds a held arrival for each module; Continue opens the first accessible lesson represented by that module, and Close returns to the same scene. A scene transition never opens teaching automatically.

`assessment-course-navigator.tsx` detects only the exact `designpd-alignment` course for the new integration. Spiritual Gifts/Fruitful logic is unchanged except the requested shared audio visibility correction (`collapsible={false}`), and additive scene title/name props. Map remains the existing small round button/dialog with real availability/completion status and report link; there is no permanently expanded route overlay.

## Geography / cameras

| Module | Place / camera | Elevation |
|---|---|---|
| How Your Design Moves | Shared classroom | Station 600 ft |
| Unpacking Your Report | DESIGN hut interior, stump and personalized generic cover | Station-side trail |
| Planning | Near edge of bridge before crossing, local high point ahead | 250 ft |
| Deciding | Jungle path, bridge then distant station behind | Ascent |
| Doing | Local high point facing Journey and Expedition | 1,000 ft |
| Applications | Left corner around ochre rock | Descent |
| Alignment | Distinct right corner around buttress tree | Descent |
| What's Next | Through Waypoint arch toward low river | 750 ft |

River / trail exit: 100 ft; Journey: 3,200 ft; Expedition: 4,400 ft. Intermediate source-unspecified stops are not represented as surveyed elevations. The source relief map is copied unchanged from document image4 into the Map dialog, with the agreed datum explained in its caption. The generated photographs express these sight lines; their precise geometry is illustrative, not a surveyed reconstruction.

## Integration note for parent

An optional `learnerName` navigator prop supports the classroom first-name welcome and generic DesignPD cover name. The server course route should supply its already authenticated display name; no client-side account lookup or invented preview identity is used. Without that prop, the UI deliberately uses a generic welcome/“Your personal report”. The shared classroom is `/brand/trail-world/classroom.webp` (parent-owned).

## Art / motion

Seven separate generated full-scene photographs replace an initial low-resolution sheet attempt. Final raster dimensions: scenes 2/4/5/6 are 1672×941; scenes 3/7/8 are 1536×1024. The initial 418×418 sheet crops have all been replaced. All assets are DesignPD-specific. The report name/title are live text positioned over the blank physical paper, not invented scores or a fake downloadable report. Ambient dust motes animate only their transforms/opacity, never terrain/furniture; reduced-motion disables them. This is subtle ambient life, not leaf-by-leaf extraction.

## Checks / boundaries

- TypeScript: passed after component integration and passed again on the final integrated tree (`npm run typecheck`).
- Existing `tests/designpd-course-access.cjs`: passed.
- Existing `tests/designpd-unlock-ui.cjs`: passed.
- `scripts/verify-designpd-source-parity.mjs`: passed 222 source rows, 240 profile combinations and 130,931 numeric vectors; no historical report fixture configured.
- `tests/designpd-report-state.cjs`: failed at line77: fixture expects `/designpd/thanks?...`, existing action instead redirects unverified test account to `/assessments/designpd?message=Verify+your+account+email+first`. Neither action, test nor report implementation was edited by this work. This is not claimed as a pass.
- Isolated browser QA PASSED all eight scenes at 1440, 390 and 320 pixels: held arrivals, Continue to canonical first lesson, original authored reflection IDs, authored audio visible outside collapsed details, Close to same scene, Map report URL, Escape focus restoration, zero JS errors, zero non-read requests. See `outputs/designpd-expedition-20261209/verification.json`.
- Curriculum inventory: 8 modules, 23 lessons, 22 authored reflection prompts, 6 authored companion moments; all six audio files exist. Source SHA-256 `1e4a22002d99c2a7c6fed960e162185de8c30301dba54c40d20950fdcf346b91`.
- Isolated actual-React browser harness lives in `outputs/designpd-expedition-20261209/verify.cjs`; uses real navigator, DesignPD components and curriculum with mocked progress/reflection services. Screenshots/check results are local evidence, not signed-in hosted certification.
- No commit, push, deployment, learner network writes, entitlement changes, report generation or progress mutation executed.
