# Dec10 full mobile audit

Authorized target: Sandbox2 only, canonical https://dydd-online-school-sandbox-2.vercel.app/journey. Starting SHA a5dd9ec7f9ab21f513bffbd2c85fbf01ee6a23af. Audit spans every Dec10 Eastern commit, including atmosphere/Ranger/classroom, course books/readers/Map/Outline, Kit/Notes and the complete Journey image/gate/report corrections.

## Narrow correction

At320px, Gifts practice first-page excerpt actually clipped: textRange left -13px, not merely a photographed page edge. Keep the authentic full-bleed source camera and trace projection unchanged. Only at <=360px, inset the first page short excerpt farther into its visible paper and use80px art-space type (still larger than desktop excerpt); leave the complete right-page excerpt untouched. No curriculum, learner state, source image, other course or wider viewport changes.

A first camera-shrink diagnostic was visually rejected (inset scene borders); a subsequent both-page-padding diagnostic correctly failed the complete-right-excerpt overflow assertion. Neither was released. Full paragraph phone reading is still provided by Continue/the normal reader; scene books intentionally contain larger authentic excerpts.

## Repeatable acceptance

`scripts/verify-sandbox2-full-mobile-dec10.mjs` extends the established safe harness with all four portrait widths, mobile landscape, actual textRange bounds (not outer photographic corners), complete excerpt height, full-bleed camera, native scene book open/close, Map touch close, open-map portrait-to-landscape rotation and forward/reverse focus containment, native one-finger scene pan, zoom attempts, regular reader/Map/Outline/no-overflow/image checks. For landscape supply CLEANUP_WIDTHS=844 CLEANUP_HEIGHT=390. Default base is canonicalSandbox2; only localhost3158 is otherwise allowed.

All nonread transports and progress/reflection metadata GETs are isolated in browser memory. Ordinary learner gate/bypass/save/failure/history tests are fixtures; actual saved owner report reads are read-only. No real learner progress, reflection, email or assessment submission is triggered. Native headless pinch synthesis may leave visualViewport.scale=1: record INFO and verify200% CDP page-scale zoom separately; do not mislabel this physical touch/Safari certification.

Required widths320/375/390/430 and844x390; exact hosted release rerun and screenshot review required. Preserve earlier failed diagnostic evidence separately. Complete audit TXT, QA JSONs, screenshot boards, source/release proof under workspace outputs/sandbox2-full-mobile-dec10.
