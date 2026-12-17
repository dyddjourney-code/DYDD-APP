# Outfitter Bible Plans and legibility — Sandbox2 only

- Bible Plans replaces the Reflections shelf navigation. It opens the same accessible native “In preparation” dialog as other future resources; it does not navigate to course Field Notes. Field Notes itself remains untouched.
- Future intent (not implemented): a Bible-reading builder supporting reading timelines/schedules and designing structured Bible plans. No builder, forms, account state or data changes in this release.
- Original cream booklet is lettered DYDD / Bible / Plan in high-contrast 14px bold source lettering; CARE’s original four stickers retain their positions and colored sections with crisp 12px bold Connect / Act / Reflect / Explore.
- Retain the original continuous room crossbeam and trace the cabinet composite start beneath its lower edge, removing the mismatched second cornice. Apply the same authored cabinet to wide and portrait arrivals; close is still exactly the wide room camera crop (65,0,1153,612), not an independently regenerated picture.
- Reproduce: `python3 scripts/compose-outfitter-continuity.py`. Original artwork is unchanged. All 12 cubbies, objects, foreground lamp repair and existing three genuine destinations retained.
- Scoped native Chromium test: `node scripts/verify-outfitter-bible-plans.cjs`; all non-read requests aborted. Desktop/phone/320/landscape arrival, close, zoom, five dialogs, focus containment/return and native touch shelf panning.

Evidence: outputs/outfitter-bible-plans-20261217/. Phone tests are Chromium touch emulation, not physical Safari. Small lettering remains naturally smaller at distant arrival scale.
