"""Recess the four existing scripture rasters; never redraw or replace their glyphs.

Reproducible against the approved 010e2af scene. Only the bright letter strokes
and their one-pixel lower bevel are treated; the original wood grain, botanical
carvings, source dimensions and every pixel outside those supports are exact.
"""
from pathlib import Path
import io, json, hashlib, subprocess
from PIL import Image, ImageFilter, ImageChops

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent.parent / 'outputs/sandbox2-ranger-fieldkit-20261210/ranger'
ASSET = 'public/brand/environments/ranger-desk-counter.webp'
BASE = '010e2af'
BOXES = [(176, 842, 414, 859), (602, 842, 774, 859),
         (945, 842, 1154, 859), (1340, 842, 1521, 859)]
REFERENCES = ['EPHESIANS 2:10', 'JOHN 15:5', '1 PETER 4:10', 'JOHN 15:8']
OUT.mkdir(parents=True, exist_ok=True)
source = subprocess.check_output(['git', 'show', f'{BASE}:{ASSET}'], cwd=ROOT)
before = Image.open(io.BytesIO(source)).convert('RGB')
mask = Image.new('L', before.size)
mp = mask.load()
for x0,y0,x1,y1 in BOXES:
    for y in range(y0,y1):
        for x in range(x0,x1):
            r,g,b = before.getpixel((x,y))
            coverage = max(0,min(1,(r-118)/55))*max(0,min(1,(g-66)/38))
            mp[x,y] = int(coverage*255)
after = before.copy()
support = Image.new('L',before.size)
for x0,y0,x1,y1 in BOXES:
    for y in range(y0,y1+1):
        for x in range(x0,x1):
            m = mp[x,y]/255
            lip = max(0,mp[x,y-1]/255-m)*.42
            if not (m or lip): continue
            rgb = before.getpixel((x,y))
            cut = [v*factor+offset for v,factor,offset in zip(rgb,[.52,.45,.38],[14,8,4])]
            face = [v*(1-m)+c*m for v,c in zip(rgb,cut)]
            after.putpixel((x,y),tuple(int(v*(1-lip)+h*lip) for v,h in zip(face,[154,92,42])))
            support.putpixel((x,y),255)
after.save(ROOT/ASSET, lossless=True, method=6)
# Proof reads the actual written WebP, not the in-memory candidate.
after = Image.open(ROOT/ASSET).convert('RGB')
delta = ImageChops.difference(before, after)
assert ImageChops.multiply(delta,ImageChops.invert(support).convert('RGB')).getbbox() is None
assert before.size == after.size == (1672,941)
before.save(OUT/'before.png'); after.save(OUT/'after.png')
support.save(OUT/'exact-change-support.png');delta.save(OUT/'pixel-difference.png')
proof=Image.new('RGB',(1430,140),'#17100b')
for y,im in [(0,before),(70,after)]:
    proof.paste(im.crop((150,830,1580,870)),(0,y+15))
proof.resize((2860,280)).save(OUT/'references-before-after-2x.png')
receipt = dict(baseline=BASE, asset=ASSET, references=REFERENCES,
    referenceBoxes=BOXES, dimensions=list(after.size), changedPixelBounds=delta.getbbox(),
    changedPixels=sum(p != q for p,q in zip(before.getdata(),after.getdata())),
    outsideGlyphSupportExact=True, glyphsRedrawn=False, geometryChanged=False,
    sourceSHA256=hashlib.sha256(source).hexdigest(),
    outputSHA256=hashlib.sha256((ROOT/ASSET).read_bytes()).hexdigest())
(OUT/'preservation.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps(receipt,indent=2))
