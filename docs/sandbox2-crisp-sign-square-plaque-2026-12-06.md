# Crisp Base Camp grooves / square-post plaque

Sandbox2 only; supersedes the rejected blurred paint/lower plaque treatment.
Source: 386cdbf:public/brand/sandbox2-jungle.webp. Reproduce with scripts/sandbox2-crisp-sign-square-plaque.py SOURCE public/brand/sandbox2-jungle.webp.

Existing dark engraved contours filled carefully in muted aged ivory, without dilation, blur, halo or spray. Only an inward one-pixel intensity antialias transition preserves groove edge geometry. Isolated dark grain components discarded. All board texture outside glyphs retained.

Accepted bronze design reduced and perspective-projected onto the square foreground post's flat front face ABOVE rope, inset quad [(1360,615),(1390,617),(1392,642),(1361,638)]. Entire plate contained within face; no top/right overhang or rope overlap. Old lower plaque area and rejected stone inscription restored EXACTLY from approved source. Zero decoded changes outside sign (320,470)-(435,559), new plaque (1358,613)-(1395,645) against approved source. No application/code/motion/other artwork changes.

Deploy only guarded scripts/deploy-sandbox2.mjs after branch push. Evidence: workspace outputs/basecamp-crisp-sign-square-plaque-2026-12-06.

## Plaque readability correction
Same exact plaque quad/rim/bolts. Replaced tiny serif relief with larger clean sans ink, cropped actual glyph bounds to maximize plate area; dark bronze text field and flat ivory lettering. Text applied after scratches, no emboss/shadow/glow/patina on glyphs. Delta versus d3b7dd8 is ONLY (1364,618)-(1387,638); approved purpose boards and every exterior pixel exactly unchanged. At shallow landscape this fixed physical plate remains tiny; no claim of comfortable microtext reading. Evidence: outputs/basecamp-readable-plaque-2026-12-06.

## Actual enlargement / quality correction
Plate quad now [(1358,612),(1392,614),(1394,645),(1359,641)]: width +13%, height +25% (average sides). Still inset on the same flat front face, above rope; no exterior shadow. Full destination rendered at 4x then Lanczos downsampled, giving clean anti-aliased glyph edges instead of native-grid stair steps. Native artwork remains1672x941; no invented detail/upscale claims. Delta versus dc2b39b confined to (1356,610)-(1396,646); every other decoded pixel exact including purpose lettering. No application/motion changes. Evidence workspace outputs/basecamp-larger-sharper-2026-12-06/.
