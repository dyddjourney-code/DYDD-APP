"""Restore the mountain-only later connector overlay from its approved predecessor.
No generated artwork, interpolation, resizing, sharpening or green-route changes.
"""
from pathlib import Path
from PIL import Image, ImageChops
import io, subprocess, json
ROOT=Path(__file__).resolve().parents[1]
TARGET='public/brand/adventure/realistic-ranger-traced-connectors-20261202.webp'
base=Image.open(io.BytesIO(subprocess.check_output(['git','show','16798d40:'+TARGET],cwd=ROOT))).convert('RGB')
original=base.copy()
source=Image.open(ROOT/'public/brand/adventure/realistic-ranger-north-path-20261202.webp').convert('RGB')
assert base.size==source.size==(1672,941)
base.paste(source.crop((0,0,850,355)),(0,0))
assert ImageChops.difference(base,original).getbbox()==(460,50,515,114)
base.save(ROOT/TARGET,lossless=True,method=6)
print(json.dumps({'changedBounds':[460,50,515,114],'otherPixelsExact':True}))
