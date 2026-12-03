"""Source-faithful local masks. Original approved Fireside file is never modified."""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
import json, hashlib
root=Path(__file__).resolve().parents[1]
source=root/'public/brand/environments/fireside.webp'
im=Image.open(source).convert('RGB'); w,h=im.size
out=root/'public/brand/fireside';out.mkdir(exist_ok=True)
# Geometry authored in a 1200 x 675 reference, mapped to the native source.
def box(b):return tuple(round(v*(w/1200 if i%2==0 else h/675)) for i,v in enumerate(b))
# The isolated right-hand amber glimmer and its water streak, not the distant
# group of camp lights (810..845 / 240..260) or the tent at 990 / 296.
base=im.copy()
for b,offset in [((1113,157,1140,184),(25,0)),((1113,376,1144,454),(-45,0))]:
    b=box(b);dx=round(offset[0]*w/1200);dy=round(offset[1]*h/675)
    patch=im.crop((b[0]+dx,b[1]+dy,b[2]+dx,b[3]+dy))
    mask=Image.new('L',patch.size);ImageDraw.Draw(mask).ellipse((2,2,patch.width-3,patch.height-3),fill=255);mask=mask.filter(ImageFilter.GaussianBlur(3))
    base.paste(patch,b[:2],mask)
base.save(out/'clearing.webp',lossless=True)
items={
'lantern':((910,389,929,418),'ellipse',None),
'flame':((585,378,638,457),'ellipse',None),
'smoke':((588,292,652,391),'ellipse',None),
'right-vine':((1160,137,1199,357),'polygon',[(23,0),(39,0),(39,90),(25,220),(9,220),(16,137),(8,73)]),
'left-vine':((252,43,274,232),'polygon',[(6,0),(18,0),(14,189),(3,189),(7,90)]),
'camp':((977,287,1009,305),'ellipse',None),
'reflection':((982,323,1007,354),'ellipse',None),
'group':((809,240,846,259),'ellipse',None),
'group-reflection':((810,328,842,385),'ellipse',None),
'leaf':((1001,623,1036,656),'polygon',[(1,32),(5,12),(32,0),(30,15),(14,29)])}
receipt={}
for name,(b,kind,points) in items.items():
    native=box(b); crop=im.crop(native).convert('RGBA'); mask=Image.new('L',crop.size);d=ImageDraw.Draw(mask)
    if kind=='ellipse':d.ellipse((3,3,crop.width-4,crop.height-4),fill=255)
    else:d.polygon([(round(x*w/1200),round(y*h/675)) for x,y in points],fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(1 if 'vine' in name or name=='leaf' else 3));crop.putalpha(mask)
    crop.save(out/(name+'.webp'),lossless=True)
    receipt[name]={'referenceBox':b,'nativeBox':native}
receipt['cleanupMasks']=[{'referenceBox':[1113,157,1140,184],'nativeBox':box((1113,157,1140,184)),'sourceOffsetReference':[25,0]},{'referenceBox':[1113,376,1144,454],'nativeBox':box((1113,376,1144,454)),'sourceOffsetReference':[-45,0]}]
receipt['sourceSHA256']=hashlib.sha256(source.read_bytes()).hexdigest()
(root/'docs/sandbox2-fireside-motion-patches.json').write_text(json.dumps(receipt,indent=2)+'\n')
