"""Verify/regenerate source-exact Camp glass and the phone-visible hanging vine.

Pillow required. Default is read-only; --write regenerates only nine task assets.
The approved 1672x941 illustration is never edited. Masks are decorative alpha.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import hashlib
import io
import json
import math
import sys

root = Path(__file__).resolve().parents[1]
source = Image.open(root / 'public/brand/sandbox2-jungle.webp').convert('RGBA')
manifest = json.loads((root / 'docs/sandbox2-camp-light-patches-2026-12-02.json').read_text())
for item in manifest:
    patch = source.crop(tuple(item['sourceBounds']))
    alpha = Image.new('L', patch.size)
    for y in range(patch.height):
        for x in range(patch.width):
            distance = math.hypot((x + .5) / patch.width * 2 - 1, (y + .5) / patch.height * 2 - 1)
            alpha.putpixel((x, y), round(max(0, min(1, (.96 - distance) / .38)) * 255))
    patch.putalpha(alpha)
    encoded = io.BytesIO()
    patch.save(encoded, format='WEBP', lossless=True, method=6)
    contents = encoded.getvalue()
    target = root / 'public' / item['output'].lstrip('/')
    assert hashlib.sha256(contents).hexdigest() == item['sha256']
    if '--write' in sys.argv:
        target.write_bytes(contents)
    assert contents == target.read_bytes(), item['output']

item = json.loads((root / 'docs/sandbox2-visible-vine-2026-12-02.json').read_text())
patch = source.crop(tuple(item['sourceBounds']))
mask = Image.new('L', patch.size)
draw = ImageDraw.Draw(mask)
draw.line([(14,0),(14,34),(13,65),(15,99),(14,133),(15,169),(16,204),(15,243),(17,277),(17,305)], fill=230, width=5)
draw.line([(14,33),(9,49),(9,66),(12,83),(14,99)], fill=210, width=3)
draw.line([(14,66),(22,78),(22,102),(17,116),(15,131)], fill=210, width=3)
draw.line([(15,116),(8,135),(10,149),(15,164)], fill=200, width=3)
patch.putalpha(mask.filter(ImageFilter.GaussianBlur(.55)))
encoded = io.BytesIO()
patch.save(encoded, format='PNG')
contents = encoded.getvalue()
target = root / 'public' / item['output'].lstrip('/')
assert hashlib.sha256(contents).hexdigest() == item['sha256']
if '--write' in sys.argv:
    target.write_bytes(contents)
assert contents == target.read_bytes()
print('PASS 8 source-exact Camp glass crops + 1 source-exact phone-visible vine trace; original artwork untouched.')
