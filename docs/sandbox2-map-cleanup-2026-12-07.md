# Sandbox2 station/footer and map cleanup — December 7, 2026

Presentation-only continuation of16798d40. Deploy ONLY using scripts/deploy-sandbox2.mjs.

- Station and desk bottom strip contains established app support destinations `/contact`, `/privacy`, `/terms`, labelled Contact, Privacy Policy, Terms of Service. Header Base Camp remains; duplicate bottom Base Camp removed only for those two scenes. Other destination return routes remain.
- Desk control text exactly Ask the Ranger; existing authored FAQ and dialogue behavior preserved. No character/chat implementation.
- Brown mountain summit connector restored using exact previous approved image pixels. Reproduce with `python3 scripts/sandbox2-map-cleanup.py`. Only55×64bounding support changes; all other raster pixels exact. No AI, resize, sharpen, or invented detail.
- Green trail coordinates/colors/dashes/marker positions remain unchanged. Life360 red guidance alone modestly continues past first tree clump and down left on the far slope; a path break preserves foliage occlusion. No new brown raster trail.
- Map direct manipulation no longer has a780ms interpolated transform lag, which could make zoom-to-drag jump between displayed and logical coordinates. Capture marker pointer on actual button rather than child label/pin; legend UI is not terrain drag handle. Existing bounded transform, anchored pinch, reset, dialog/keyboard behavior retained.

Quality audit (all seven scenes +relief) found no genuine higher-native-resolution exact-look original. Most native1672×941; Waypoints served3840×2160 is previously upsampled from1672×941, not new native detail. Existing files/quality preserved. No misleading4Kreplacement. Detailed dimensions/served CSS sizes and actual native-input QA in workspace outputs/sandbox2-map-cleanup-2026-12-07.

Existing privacy and terms destinations currently contain explicit preparation placeholders. Links preserved to real app pages; this pass does not invent legal policy text. Contact existing form not submitted during read-only QA.
