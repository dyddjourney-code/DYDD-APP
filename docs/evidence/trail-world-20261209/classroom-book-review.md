# Isolated classroom/book fixture review

Fixture script: `scripts/verify-trail-classroom-fixture.cjs`. Uses actual components, React SSR + hydrateRoot, actual local brand artwork, local synthetic QA profile, and original assessment URLs served by local stub documents. Does not test hosted access, learner authentication, or assessment completion. No product edits or Next build.

Full matrix was executed: classroom 4 trails × widths 320/390/768/1280/1920; scene books Fruitful stops 2–5 / Gifts stops 2–6 across same widths. QA JSON and screenshots are under `/home/openclaw/.openclaw/workspace/outputs/trail-world-20261209/fixture`.

## Harness findings requiring clean rerun

- Original HTML lacked UTF-8 charset, which causes mojibake in SSR markup and React recovery errors on Unicode (arrow, Galatians reference en-dash, etc.). Added `<meta charset="utf-8">` to script. Earlier hydration and complete-verse failures are **not valid product findings**.
- CSS module class renaming initially affected `.webp` in CSS URLs. Parent independently corrected class-selector regex; script also preserves image extensions. Earlier classroom screenshots without artwork must not be used.
- SVG `g` cannot be focused with Puppeteer's HTML-only `ElementHandle.focus`; native DOM `e.focus()` now used.
- Bounding-box-center clicks on transformed SVG groups can land outside actual page geometry. Native click failures need point hit-testing before being called product failures.

## Potential genuine source-content finding

`components/trail-scene-details.tsx:27–29`: `plainBody()` retains strings and `.text` blocks but drops `kind:list` blocks completely, and uses `String(array)` for scripture arrays (comma concatenation). The second selected Gifts practice lesson `within-community` fails complete selected-body comparison. See `lib/courses/spiritual-gifts-service.ts` selected lesson list items. This finding should be checked with corrected UTF-8 fixture, distinguishing intended list preservation from display-only plain prose.

Classroom actions, original iframe href, viewport frame, original course Proceed href, Back to desk, Field Kit href and no-page-overflow checks passed in the completed matrix. Actual DOM animation inventory and reduced-motion zero-animation checks were recorded. Keyboard Enter/Space/Escape and focus-return passed.

At handoff another process launched by the parent is running the same fixture on port 3995 (PID 1499588 at observation); this child did not kill the parent's server. This child's own run exited and closed its server. The parent's rerun started before the charset fix and therefore needs a clean rerun.

## Clean final rerun — parent verified 19:09 UTC

**PASS626 checks; zero failures, hydration/JS errors or external requests.** Correct UTF8, protected CSS artwork URLs and native SVG bounding-box pointer handling are in place. Actual generated Gifts2/5/6 and sharpened3 source backgrounds are used. `plainBody` now preserves lists and Scripture text arrays; the second selected Gifts practice lesson complete-body check passes. Portrait classroom camera retains complete board/desk at320/390. All naturally cropped Gifts5/6 books have compact native phone book controls; five previously cropped native cases now pass by touch with **zero inaccessible cropped books**. Enter/Space/Escape/focus-return and full requested verses/cross/journal remain passing. Fixture server closed normally. The earlier findings above are retained as audit history, not open release defects.
