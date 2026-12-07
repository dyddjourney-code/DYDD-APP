"""Local portrait-Bible correction; no UI/other scene changes. Reproduce from pinned approved baseline."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from pathlib import Path
import subprocess, io, json, hashlib
ROOT=Path(__file__).resolve().parents[1]
BASE='02e3ddfbf400d95f62b06369e5b9beaa0282c8da'
TARGET='public/brand/environments/ranger-desk-counter.webp'
base=Image.open(io.BytesIO(subprocess.check_output(['git','show',BASE+':'+TARGET],cwd=ROOT))).convert('RGB')
source=Image.open(ROOT/'content/artwork/ranger-refinement/desk-portrait-bible-generated.png').convert('RGB').resize((184,125),Image.Resampling.LANCZOS)
layer=base.copy();layer.paste(source,(1090,535))
# Old wide Bible + ALL immediately attached pale fold remnants; adjacent real map stack starts x1274.
mask=Image.new('L',base.size)
ImageDraw.Draw(mask).polygon([(1112,555),(1224,555),(1272,602),(1272,649),(1141,654),(1110,608)],fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(.8))
# Explicit bounds keep all neighboring map-stack pixels untouched even after feather.
bound=Image.new('L',base.size);ImageDraw.Draw(bound).rectangle((1106,551,1273,658),fill=255)
mask=ImageChops.multiply(mask,bound)
result=Image.composite(layer,base,mask)
result.save(ROOT/TARGET,lossless=True,method=6)
delta=ImageChops.difference(result,base);outside=ImageChops.multiply(delta,ImageChops.invert(mask.point(lambda v:255 if v else 0)).convert('RGB'))
assert outside.getbbox() is None
assert ImageChops.difference(result.crop((1274,0,1672,941)),base.crop((1274,0,1672,941))).getbbox() is None
out=ROOT/'outputs/ranger-bible-fix-2026-12-07';out.mkdir(parents=True,exist_ok=True)
(out/'preservation.json').write_text(json.dumps({'baseline':BASE,'target':TARGET,'deltaBounds':delta.getbbox(),'outsideSupportExact':True,'adjacentMapStackExact':True,'otherFilesUnchangedByRenderer':True},indent=2))
for name,im in [('before',base),('after',result)]:im.crop((1080,520,1300,670)).resize((1100,750)).save(out/(name+'-detail.jpg'),quality=97)
print('PASS exact outside-mask and adjacent-stack preservation',delta.getbbox())
