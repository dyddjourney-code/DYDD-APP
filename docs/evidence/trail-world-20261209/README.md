# Five-trail read-only preservation and QA — 2026-12-09

## Prepared, not a browser PASS

Implementation lanes were active when this harness was prepared. Browser verification is deliberately deferred until the parent runs against final local/hosted Sandbox2. No product components, records, assessments, commits or deployments were changed by this QA task.

Static source comparison **PASS** against frozen pre-world HEAD `579c1c6c052779cb879a78ff64e242ea6df45850`:

| Trail | Canonical lessons | Modules | Scene assignments |
| --- | ---: | ---: | ---: |
| Journey | 71 | 8 | 8 |
| DesignID | 13 | 3 | 9 |
| DesignPD | 23 | 8 | 8 |
| Spiritual Gifts | 12 | 6 | 6 |
| Fruitful Life 360 | 19 | 5 | 5 |
| Total | **138** | **30** | **36** |

The proposed 127 count is not the current canonical count. Full lesson object hashes cover stable slugs/order, original authored text, image references and companion/audio definitions. Independent tracked-file hashes cover all `lib/courses`, `lib/journey`, `lib/reflections` source, including supplemental curriculum and reflection keys. Baseline/working inventory JSON includes complete source objects for inspection.

## Run

```sh
node scripts/verify-trail-world-20261209.mjs --static
TW_BASE=http://localhost:3158 node scripts/verify-trail-world-20261209.mjs --browser
TW_BASE=https://dydd-online-school-sandbox-2.vercel.app node scripts/verify-trail-world-20261209.mjs --browser
```

The browser harness uses only existing approved cached owner cookies from workspace `.secrets/fruitful-owner-qa-session.json`. It does not generate auth links, send emails, create identities, explicitly call auth refresh, or submit assessments. Ordinary server middleware may renew the existing signed-in session. If the cached session is expired, it stops on the login gate for the parent to resolve via the already approved owner-auth workflow.

Every browser non-GET request (including HEAD/OPTIONS) receives a stub; every course-progress GET is intercepted because real GETs may synchronize badges. Canonical completed slugs, `reviewAllLessons:true`, `assessmentComplete:true` are used. Journey canonical checklist slug is `discover-your-divine-design`; its fixture falls back to active Journey source. This fixture does not grant server access: the existing approved Sandbox2 owner-review identity is used. That pre-existing privilege can allow a course without completed results, so route access is not completion proof. Separate report/audio acceptance distinguishes three real archived reports from this owner’s missing eligible Fruitful report. All4 completed-bypass branches are isolated unit-tested; unexpected `/courses/arrival/*` stops the full-reader matrix. No assessment is submitted.

Five viewport widths: 1920, 1280, 768, 390, 320. Every stop uses actual enabled native map/Continue/Close buttons and real Chromium touch taps on phones; no DOM `.click()` or React handler invocation. Checks include drawer counts, first represented lesson title, held scene state, decoded scene art, same-scene Close, reader media, page overflow and JavaScript errors. Every one of 138 lesson URLs must resolve its canonical title before Continue; plain authored assessment-course body paragraphs, lists and Scripture are checked in the DOM. Static hashes cover all specialized Journey/DesignID authored content without incorrectly treating personalized prose as literal source text.

Browser artifacts (screenshots, JSON, intercepted request metadata only, no cookie values) go under workspace `outputs/trail-world-20261209/{local,hosted}`. `qa.json` is written on PASS or FAIL. This document is not a claim that browser interactions have passed yet. Physical-device behavior and detailed localized animation aesthetics still require human visual review of screenshots/recording.
