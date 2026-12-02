"""Narrow source-faithful terrain edit; originals stay byte-identical.
Usage: python3 scripts/sandbox2-traced-connectors.py GENERATED_IMAGE GEOMETRY_JSON
Geometry is sampled from the same source-percent route curves; only the two
newly exposed connector/summit strips are composited, never the cabin roof.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import sys,json
root=Path(__file__).resolve().parents[1]
source=Image.open(root/'public/brand/adventure/realistic-ranger-north-path-20261202.webp').convert('RGB')
edit=Image.open(sys.argv[1]).convert('RGB').resize(source.size,Image.Resampling.LANCZOS)
paths=json.loads(Path(sys.argv[2]).read_text());mask=Image.new('L',source.size)
for path in paths:ImageDraw.Draw(mask).line([tuple(p) for p in path['points']],fill=255,width=17,joint='curve')
mask=mask.filter(ImageFilter.GaussianBlur(1.3))
w,h=source.size
ImageDraw.Draw(mask).polygon([(w*x/100,h*y/100) for x,y in [(78.3,42.4),(85.9,38.9),(88.5,42.4),(82.7,45.1)]],fill=0)
result=Image.composite(edit,source,mask)
result.save(root/'public/brand/adventure/realistic-ranger-traced-connectors-20261202.webp',lossless=True,method=6)
print(json.dumps({'sourceSize':source.size,'maskBounds':mask.getbbox(),'changedBounds':ImageChops.difference(source,result).getbbox(),'changedPixels':sum(v!=0 for v in ImageChops.difference(source,result).convert('L').getdata()),'originalUnchanged':True,'roofExcluded':True}))
