"""Extract transparent water glints only; fixed masks never move terrain/rafts."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
ROOT=Path(__file__).resolve().parents[2]
ART=ROOT/'public/brand/designid-river'
POLYGONS={
 'launch':[(42,55),(64,55),(71,62),(61,67),(43,65)],
 'overview':[(43,53),(66,53),(79,62),(67,66),(48,61)],
 'profile':[(38,52),(64,52),(78,67),(60,69),(29,65)],
 'capacity':[(38,55),(62,55),(77,66),(62,70),(30,66)],
 'integrated':[(25,53),(73,54),(83,66),(68,69),(27,67)],
 'learning':[(23,55),(39,56),(45,67),(40,92),(15,90),(14,71)],
 'shadow':[(65,54),(84,57),(86,67),(76,73),(89,87),(71,92),(63,78),(58,69)],
 'exit':[(40,55),(64,55),(76,74),(69,80),(29,79),(29,66)]}
for name,poly in POLYGONS.items():
 im=Image.open(ART/f'{name}.webp').convert('RGB');w,h=im.size
 support=Image.new('L',im.size);ImageDraw.Draw(support).polygon([(int(x*w/100),int(y*h/100)) for x,y in poly],fill=255)
 support=support.filter(ImageFilter.GaussianBlur(5))
 mask=Image.new('RGBA',im.size,(255,255,255,0));mask.putalpha(support);mask.save(ART/f'{name}-mask.png',optimize=True)
 # Only bright existing glints, no opaque/terrain-sized copy of the photograph.
 texture=Image.new('RGBA',im.size);pixels=im.load();out=texture.load();m=support.load()
 for y in range(h):
  for x in range(w):
   if m[x,y]:
    r,g,b=pixels[x,y];brightness=min(r,g,b)
    alpha=int(max(0,min(175,(brightness-110)*1.6))*m[x,y]/255)
    out[x,y]=(r,g,b,alpha)
 texture.save(ART/f'{name}-flow.png',optimize=True)
 # Provider delivered large lossless WebP: retain native pixels with high-quality compression.
 im.save(ART/f'{name}.webp',quality=91,method=6)
