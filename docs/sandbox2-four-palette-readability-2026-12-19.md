# Sandbox2 four-palette readability and scope — December 19, 2026

## Approved boundary (supersedes account-wide appearance)

Profile remains the sole chooser. Its explanatory text is exactly:

> This color scheme applies to all trails (courses), the Memory tool, the Gathering tool, and this Profile view.

| Surface | Palette behavior |
| --- | --- |
| `/profile`, legacy `/hq` | Saved Profile palette; physical Passport excluded |
| `/journey`, `/courses/*`, `/learn/*` | Course reading/UI palette; original art and semantic assessment colors excluded |
| `/outfitter/scripture-memory` | Account palette, including exports; legacy links never override it |
| `/outfitter/gathering-guide` | Account palette, including guide exports |
| Trail Guide/course book, journal, Field Notes, Passport | Original book-standard colors, every resting/turning face and controls |
| Circles/My Circles, world/rooms, other tools | Original surface styling; not Profile-colored |

`appearanceAppliesToPath` is the shared exact route boundary. Middleware overwrites
the internal request header from the actual path (never a caller-provided scope),
so SSR starts with the correct scope; the provider updates it before client-route
paint. Account preference metadata/storage/API contract is unchanged. Native CSS
`@scope` prevents Profile descendant styling from entering physical books. Book
components also own their original ink/paper rather than inheriting global tokens.

## Implementation / verification

Four-palette, desktop/mobile actual rendered course/tools/book evidence and final
release receipt are recorded in `outputs/four-palette-readability-20261219/HANDOFF.md`.
Active control boundaries are stronger than decorative dividers; text/background
pairs include nested rich content rather than token-only checks. Original source
content, artwork, assessment/scoring/business logic, data and recent Outfitter
cleanup are preserved. No real email/calendar write is part of this work.

Release is Sandbox2 ONLY via `scripts/deploy-sandbox2.mjs`; exact SHA/project/alias
and protected project/alias/environment snapshots must pass. Other environments
are never deployment targets.

## Accepted local coverage

| Evidence | Accepted scope |
| --- | --- |
| Actual lessons | 144 unique authored lessons; 216 normal/focused-layout variants × 4 palettes × 2 viewports = 1,728 cases, 56,948 text samples / 2,056 controls |
| Journey alternate lane | 56 additional cases; 104 actual hover/focus/CARE-helper dialog states |
| Maps / outlines | 88 actual states, 5,424 UI text samples; 552 semantic/art-backed labels separately inventoried and original foregrounds invariant |
| Profile / Memory / Gathering | 88 actual states, 11,163 text samples, 117 unique checks; complete baseline plus 39 exact corrected rechecks (intentional redundant replay stop retained separately) |
| Interaction failures / loading / empty / focus | 72 actual states, 3,280 text samples; exact 18-state Field Notes correction recheck |
| Physical books | 136 actual states / 7,036 computed-style samples, including 16 live Next/Previous frames at measured CSS animation phases 417–483ms; original paper/cloth/art preserved |
| Textured original book paper | All five course tabs, four palettes, both viewports/top/end: 80 states, 2,888 text runs / 30,528 actual composited background-pixel samples |
| Real-component fixtures | 12,944 teaching text samples; 48 populated/prerequisite/error result variants using synthetic static props, not fabricated database reports |

All accepted text/overflow/runtime checks pass. Physical-book functional ink was
strengthened within its original brown/cream family where actual textured-paper
pixels exposed insufficient contrast; book paper, texture, artwork and animation
are unchanged. Course map UI includes inset result/progress text, captions and
expanded outlines; SVG/terrain/status artwork keeps its original semantic paint.

The temporary host browser mutex and generated Next development type paths were
restored before release. Run the QA scripts serially on memory-constrained hosts.
Source/art/API/library/database preservation: 941 files byte-identical; actual
course content/art/semantic invariance: 432 four-palette groups, 64 semantic
variants and 1,776 rendered image samples. No customer preference, course state,
email or calendar writes.
