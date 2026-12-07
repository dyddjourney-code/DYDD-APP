# Two Oaks marker correction — Sandbox2 only

Baseline1aaf796 preserves the Ranger initial chalkboard registration fix. Move Two Oaks dot/name to supplied greenX reference870,123 (1200×707 cropped reference). The map is rendered1464×823.5 at offset-152,0 in that reference. Therefore source image-plane anchor is69.809%,14.936%, not72.5%,17.4% viewport coordinates. Source image1672×941; see output registration.json and side-by-side source-registration.jpg.

Only Two Oaks position and its own white dot/text CSS changed. Phone6px pin needs1px horizontal padding compensation to keep dot center registered; text alone uses responsive offsets to avoid Expedition/Fruitful/Ranger overlap. Embedded phone controls occupy a44px toolbar above the art so the precisely positioned upper-right dot is not blocked by Map guide. The pink route geometry, popup, remaining positions/routes/labels, all art and Ranger counter remain exact.

QA uses actual native Chromium mouse/touch input on built app:1440/390/320/844 wide, embedded/fullscreen source registration, bounds/collision checks, dot/name popup,7independentlegends,zoom/pan/reset/Escape. NonGET/HEAD/OPTIONS blocked. Phone is Chromium emulation, not physical Safari. Only scripts/deploy-sandbox2.mjs is authorized; protected project/alias identities must remain unchanged. Evidence outputs/two-oaks-label-correction-2026-12-07/.
