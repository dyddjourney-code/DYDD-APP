# Sandbox2 reading-book artwork

The four `RangerReadingBook` placements use the existing authentic portrait front
cover `public/brand/dydd-book-cover.webp` (1841 × 2773; SHA-256
`573988aba370f23382785ba0be0dc725eb08bc291a36bbc567b95e81d062b4b5`).
`python3 scripts/render-reading-spines.py` reproducibly maps the source's ordered
TL/TR/BR/BL corners into the native 1672 × 941 scene plane, writes transparent
book props and their percentage CSS bounds. The source is not rotated or reset
as landscape artwork. Its long binding is the left edge; the short front edge
is a narrow page block. Foreshortened table views need not look portrait-shaped
in screen pixels.

## Authenticity boundary

A December 3, 2026 bounded local/Drive/public-author search found no verified
spine/full-wrap artwork. In Drive, `DYDD Book Cover.jpg`
(`1cBVYqCJ26gxTTtl8Mib-k5xPeRumqoMP`) was visually inspected: it is the underlying
unlettered watercolor only, not finished cover or spine. Public author requests
were partly unavailable (Amazon503, site502/timeout); this is not proof that no
spine exists anywhere. Search/download evidence is recorded in
`outputs/dydd-authentic-books-2026-12-03/sources/provenance.json` in the workspace.

Until actual spine artwork is located, ALL DYDD binding edges stay subtle and
unlettered: no guessed title placement, publisher mark, or invented full wrap.
Do not restore the earlier fabricated title-only spine treatment.

## Physical placement

Keep these as small scene props fully supported on the tables, not display
slabs. Station and Ranger Desk have one modest dark Bible beneath the paperback;
Bible faces are generic props, not publisher-sourced reproductions. The paperback
underside and Bible top share one contact plane, and contact shadows derive from
the actual bottom footprint. The desk stack is clear of the map's irregular edge.
Field Kit remains left of its large original journal; classroom remains right of
the original Trails book. Do not enlarge these to make text readable.

The original four Amazon author links, native minimum44px focusable hit targets,
scene navigation/authentication/environment scope and source backgrounds remain
unchanged. Snakeskin stays removed. Verify actual screenshots and input on the
canonical Sandbox2 host, not just generated composites or test assertions.
