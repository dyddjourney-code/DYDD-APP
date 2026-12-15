# Outfitter cornice alignment and brass fittings

Baseline: 771ed308 (47-card NIV DESIGN kit). Only Sandbox2 canonical release authorized.

The previous compositor sampled from inside the cabinet (112,96 /1498,161) but began the wide-room destination too low (147,184 /1020,215). That retained the old cornice/divider tops above a differently registered cabinet, producing cut-off/slanted doubled timber and overlapping fixture fragments. The independently framed close illustration also clipped the central hanging light.

`compose-outfitter-continuity.py` now registers the whole cabinet including its cornice, sampling (112,0 /1498,103) to wide (147,77 /1020,174), with corresponding portrait cornice support. Original foreground/wall/pendant fixture pixels are explicitly protected. All twelve stocked cubbies and authored card/book/journal details remain. The close view is an exact (65,0,1153,612) camera crop of the corrected wide room, resized to the existing 1672×941 asset contract. Thus ceiling, timber, hanging light and foreground are identical across the wide/close views. The approved portrait room retains its own camera while sharing the same stocked cabinet.

Eight existing close-view destinations are inset patinated brass label holders, with subtle edge highlights, small recessed fixings, dark engraved lettering and no UI chevrons. The small visible face sits within transparent 44px-minimum targets centered on the actual timber rails. Focus outlines, native links/buttons/dialogs, keyboard navigation, pan/zoom and all real destinations are preserved. Arrival intentionally remains plaque-free with one Explore Shelves action.

Evidence and reproducible native verification: `outputs/outfitter-brass-alignment-20261215`. The Scripture app, all 47 NIV cards, custom/learned local storage, original source artwork, backend and other projects are outside this change.

A third, independent clipping cause was fixed in CSS: the full-height fixed scene previously sat behind the 70px site navigation. The room camera now begins below that navigation and computes its cover dimensions from the remaining viewport height, so distant hanging-light glass and cornice are not hidden under the header. Close-view safe scrolling and short-landscape controls remain supported.

Native press verification also caught an inherited active-state `transform:translateY(1px)` replacing label centering mid-press. Label anchoring uses the independent CSS `translate` property, preserving the global tactile press transform without moving the target away from the finger.
