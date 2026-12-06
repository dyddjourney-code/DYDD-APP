# Base Camp engraved purpose sign — Sandbox2 only

The two original front-left wooden boards now read **ON PURPOSE** / **FOR PURPOSE**. Source-faithful generated engraving is composited only into inset board faces, retaining the original moss fringes, silhouettes, post, nails, foliage and scene. Native scene remains 1672×941; no new resolution claim. Pixel-difference bounds against a31998c are (323,471)–(444,563); all decoded pixels outside this local support are exactly unchanged. Lossless WebP avoids collateral recompression. Every other artwork asset and all application code remain byte-identical.

Reproduce:

```sh
git show a31998c:public/brand/sandbox2-jungle.webp > /tmp/basecamp-original.webp
python3 scripts/sandbox2-engraved-sign.py /tmp/basecamp-original.webp content/artwork/basecamp-sign-generated.png public/brand/sandbox2-jungle.webp
```

Generated source: OpenAI gpt-image-2, original crop (280,400,500,590), enlarged solely for localized editing; actual returned image 1350×1165. Engraved dark recesses and weathered bevel highlights follow each board perspective. Source mask and renderer retained. No CSS text overlay, interaction, navigation, motion, auth, private records or other scene edits.

Release must use `scripts/deploy-sandbox2.mjs`, exact project `prj_OIFpZrQcv3uqs14PEiBD1lVngXrH`, branch `sandbox2/immersive-forest-2026-11-24`, canonical `https://dydd-online-school-sandbox-2.vercel.app/base-camp`. Protected production/original sandbox/owner project targets verified unchanged by guarded release. Screenshot and test receipts: `outputs/engraved-sign/` (local delivery artifacts, not application payload).
