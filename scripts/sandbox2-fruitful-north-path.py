"""Composite only the authorized northern footpath into unchanged relief source.
Usage: python3 scripts/sandbox2-fruitful-north-path.py GENERATED_IMAGE
All source pixels outside the narrow feathered mask are preserved exactly.
"""
from pathlib import Path
import sys,json
from PIL import Image,ImageDraw,ImageFilter
root=Path(__file__).resolve().parents[1]
source=Image.open(root/'public/brand/adventure/realistic-ranger-north-water-trail-20261125.webp').convert('RGB')
edit=Image.open(sys.argv[1]).convert('RGB').resize(source.size,Image.Resampling.LANCZOS)
mask=Image.new('L',source.size)
path=[(1462,376),(1430,365),(1398,354),(1368,349),(1345,343),(1320,337),(1300,328),(1287,320)]
ImageDraw.Draw(mask).line(path,fill=255,width=18,joint='curve')
mask=mask.filter(ImageFilter.GaussianBlur(2))
# The cabin roof occludes the new trail; never repaint its approved pixels.
ImageDraw.Draw(mask).polygon([(1298,411),(1435,365),(1535,405),(1440,460)],fill=0)
Image.composite(edit,source,mask).save(root/'public/brand/adventure/realistic-ranger-north-path-20261202.webp',lossless=True,method=6)
print(json.dumps({'sourceSize':source.size,'maskBounds':mask.getbbox(),'path':path}))
