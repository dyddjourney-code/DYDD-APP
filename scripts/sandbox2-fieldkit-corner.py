"""Keep the source window/waterfall pixels; use generated same-room corner at right.
Usage: python3 scripts/sandbox2-fieldkit-corner.py GENERATED_IMAGE
The vertical feather sits on the unchanged heavy window post, not on the water.
"""
from pathlib import Path
import sys
from PIL import Image
root = Path(__file__).resolve().parents[1]
source = Image.open(root / 'public/brand/environments/fieldkit-window-table.webp').convert('RGB')
corner = Image.open(sys.argv[1]).convert('RGB').resize(source.size, Image.Resampling.LANCZOS)
w, h = source.size
mask = Image.new('L', source.size)
# The original side-window registration is retained; feather only across timber.
mask.putdata([round(255 * min(1, max(0, (790-x)/30)) * min(1, max(0, (460-y)/30))) for y in range(h) for x in range(w)])
Image.composite(source, corner, mask).save(root / 'public/brand/environments/fieldkit-window-corner.webp', 'WEBP', quality=92, method=6)
