# Sandbox2 DESIGN Scripture Memory — December 15, 2026

## Scope and source

Authorized target: existing `dydd-online-school-sandbox-2`, project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`. Baseline `3806cc2` includes identical stocked cubbies across arrival/close views and the earlier lamp clearance fix. Room component, scene art, shared stylesheet, account, auth, DB, billing and other environments are unchanged.

Input: user attachment `DYDD_complete_scripture_library---621be8ac-7ef2-41f6-934e-10d09fc015b6.xlsx`, sheet **DYDD Scripture Library**, rows **2–48**. Read independently with ZIP/XML, not inferred from conversation. Columns A/B supply category/original subtopic, C supplies reference, D supplies original quotation. Full source file hash and row-level source labels/quotations are retained in `lib/scripture/design-memory.json` and the review XLSX.

The workbook has 47 rows, 45 distinct passages, 50 distinct verse numbers. Preserve two repeated passages in their authored categories: Romans 8:28 (Grace/Story), 1 Peter 4:10 (Gifts/Niche). Categories: Grace 7, Identity 4, Design 12, Expertise 5, Gifts 5, Story 6, Desire 4, Niche 4.

## Exact NIV verification

32 workbook quotations are excerpts or differ from the complete reference. Do not label those excerpts as complete NIV. No local Biblia credential/integration was found in the access map, secret filenames, relevant environment names or exact source search. The NIV text was instead retrieved directly from **Bible Gateway’s publisher-licensed NIV** pages for every distinct reference, including both retained starter references. This is independent source verification, not a claim that a Biblia account was connected or that licence status was audited.

47 distinct source pages cover the 45 main passages and 2 starter passages. Every source response was checked for the NIV version wrapper and the exact expected verse-number coverage. Source markup was cleaned only of headings, verse numbers, crossreferences and footnotes; inline text/punctuation was retained and whitespace normalized. Do not “fix” lower-case starts or open quotations in a verse that begins/ends mid-sentence. Complete passages are used, including the previously missing Psalm 139:14 and the second verses of multi-verse references.

Reproduction: run `python3 scripts/import-design-memory.py <original-workbook-path> <review-output-directory>`, then `python3 scripts/export-design-memory.py <review-output-directory>`. Import uses stdlib XLSX XML plus BeautifulSoup; cached source HTML is stored only in the review output directory. Each committed row has publisher URL, source HTML SHA256, original workbook row/text, translation and covered verse numbers. Export uses stdlib ZIP/XML; no Excel macros/external formulas. The workbook has a filterable Verse library and Source and counts sheet, freeze panes and wrapped cells.

## Experience

- Main **DYDD DESIGN · 47 NIV cards** is the default kit, beside retained 2-card NIV starter and existing custom browser kit.
- Optional category selector exposes all 8 source categories and counts.
- One simple focus per card, replacing combined descriptive labels; original source topics retained in review data.
- Three deliberate steps: **topic → Reveal verse → Reveal reference → Return to topic**. Reference is absent from the rendered topic and verse stages. Next/category/kit/mode changes reset to topic.
- Existing recitation comparison, random/recent/last-four review and local custom-card/learned storage remain. Stable starter IDs/storage key unchanged; starter passages converted from KJV to verified NIV.
- No per-card copyright blocks. Built-in NIV is identified at kit level. User-authored custom cards remain user-provided; they are not silently relabelled or rewritten.
- Downloadable source-traceable XLSX available in the kit and at `/downloads/DYDD-DESIGN-memory-review.xlsx`.

## Verification and release

`npm run typecheck`; `npm run build -- --webpack` (141 routes); `node scripts/verify-design-memory.cjs` against optimized local server and again with `DESIGN_MEMORY_ORIGIN=https://dydd-online-school-sandbox-2.vercel.app`.

The targeted harness exercises every source row through all three card stages, category counts/mappings, next-wrap, full-NIV recitation matching/mismatch, learned reload, both starter translations, custom-card persistence, random/recent review, 1920/1280/768/390/320 widths, actual retained room→Scripture link and byte-exact XLSX download. Non-GET/HEAD/OPTIONS requests are aborted during QA. Browser touch coverage is emulated Chromium, not physical Safari. No broader map suite is needed for unchanged room geometry/assets.

Deploy only after local acceptance: push the scoped commit, then run `node scripts/deploy-sandbox2.mjs`. The existing guarded script checks project, branch, exact pushed SHA, canonical alias and three protected project production targets. Release receipt, full checks, actual screenshots and final handoff are in workspace `outputs/dydd-design-memory-20261215`. Never use the generic sandbox deployment script.
