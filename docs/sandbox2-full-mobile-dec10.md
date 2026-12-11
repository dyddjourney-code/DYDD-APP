# Dec10 full mobile audit

Authorized target: Sandbox2 only, canonical https://dydd-online-school-sandbox-2.vercel.app/journey. Starting SHA a5dd9ec7f9ab21f513bffbd2c85fbf01ee6a23af. Audit spans every Dec10 Eastern commit, including atmosphere/Ranger/classroom, course books/readers/Map/Outline, Kit/Notes and the complete Journey image/gate/report corrections.

## Narrow correction

At320px, Gifts practice first-page excerpt actually clipped: textRange left -13px, not merely a photographed page edge. Keep the authentic full-bleed source camera and trace projection unchanged. Only at <=360px, inset the first page short excerpt farther into its visible paper and use80px art-space type (still larger than desktop excerpt); leave the complete right-page excerpt untouched. No curriculum, learner state, source image, other course or wider viewport changes.

A first camera-shrink diagnostic was visually rejected (inset scene borders); a subsequent both-page-padding diagnostic correctly failed the complete-right-excerpt overflow assertion. Neither was released. Full paragraph phone reading is still provided by Continue/the normal reader; scene books intentionally contain larger authentic excerpts.

## Repeatable acceptance

`scripts/verify-sandbox2-full-mobile-dec10.mjs` extends the established safe harness with all four portrait widths, mobile landscape, actual textRange bounds (not outer photographic corners), complete excerpt height, full-bleed camera, native scene book open/close, Map touch close, open-map portrait-to-landscape rotation and forward/reverse focus containment, native one-finger scene pan, zoom attempts, regular reader/Map/Outline/no-overflow/image checks. For landscape supply CLEANUP_WIDTHS=844 CLEANUP_HEIGHT=390. Default base is canonicalSandbox2; only localhost3158 is otherwise allowed.

All nonread transports and progress/reflection metadata GETs are isolated in browser memory. Ordinary learner gate/bypass/save/failure/history tests are fixtures; actual saved owner report reads are read-only. No real learner progress, reflection, email or assessment submission is triggered. Native headless pinch synthesis may leave visualViewport.scale=1: record INFO and verify200% CDP page-scale zoom separately; do not mislabel this physical touch/Safari certification.

Required widths320/375/390/430 and844x390; exact hosted release rerun and screenshot review required. Preserve earlier failed diagnostic evidence separately. Complete audit TXT, QA JSONs, screenshot boards, source/release proof under workspace outputs/sandbox2-full-mobile-dec10.

## Short landscape Notes map

Independent native QA found a real844x390 Field Notes map defect: desktop height-based paper cap shrank the map below its absolutely positioned legend, clipping the first three trail controls. Extend the established in-flow mobile legend/layout to short landscape viewports up to1100px wide, and apply the desktop height-fit cap only above600px high. No trail IDs, notebook answers, iframe contents, return routes or source art changes. Native close→all-five-legend-reopen is required at844x390 before release. Initial failing independent evidence retained under kit-notes/.

Short-landscape native regression: `KIT_MAP_ONLY=1 KIT_MAP_WIDTHS=320,375,390,430,844 NOTES_BASE=https://dydd-online-school-sandbox-2.vercel.app NOTES_OUT=<output> node scripts/verify-sandbox2-notes-mobile-dec10.mjs`. It verifies actual legend center hit ownership, Explore/Whole map zoom, full paper capture, native close/reopen for all five trails, writing-only summaries and no document overflow; all browser writes/metadata reads remain isolated. Full lifecycle/Kit/25-return mode remains available without KIT_MAP_ONLY.

Scene harness uses actual visible desktop lettering as the landscape book hit target; mobile excerpts are hidden above700px. Dialog scrolling is driven until the actual content end and compositor readiness, rather than assuming five swipes or window.scrollY identifies an inner scroller. Native touch movement/actual200% zoom evidence is distinct from synthetic-pinch support.

## Map progress contrast

Actual hosted mobile screenshot showed Journey Map completed-count text inheriting light forest muted text (rgb208/211/197) on light paper (rgb244/240/229), despite structural checks passing. Scope an explicit dark-green, fully opaque completion label inside the Map header only. Require measured text/paper contrast>=4.5 at all five widths and actual screenshot inspection. This changes presentation only, never completion counts or gate rules.
