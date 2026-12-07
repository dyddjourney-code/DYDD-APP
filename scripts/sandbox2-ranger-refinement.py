"""Source-faithful local props; retain original jacket and pixels outside explicit supports."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import subprocess,io,json,hashlib
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'outputs/ranger-refinement-2026-12-07';SRC=ROOT/'content/artwork/ranger-refinement';BASE='31aa850'
def original(path):return Image.open(io.BytesIO(subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT))).convert('RGBA')
def patch(base,name,box,poly):
 gen=Image.open(SRC/(name+'-generated.png')).convert('RGBA').resize((box[2]-box[0],box[3]-box[1]),Image.Resampling.LANCZOS);mask=Image.new('L',base.size);ImageDraw.Draw(mask).polygon(poly,fill=255);mask=mask.filter(ImageFilter.GaussianBlur(.45));layer=Image.new('RGBA',base.size);layer.paste(gen,box[:2]);base.alpha_composite(Image.composite(layer,Image.new('RGBA',base.size),mask));return mask
# ONLY first/nearest left stack. Other two and all carvings are untouched.
deskpath='public/brand/environments/ranger-desk-counter.webp';desk=original(deskpath);old=desk.copy();mask=patch(desk,'desk',(1090,535,1280,660),[(1116,562),(1220,562),(1266,610),(1266,645),(1146,649),(1114,600)]);desk.convert('RGB').save(ROOT/deskpath,lossless=True,method=6)
# Roll was crossing the rim. Explicit support stays clear of magnifier and terrain.
stationpath='public/brand/environments/ranger.webp';station=original(stationpath);stationold=station.copy();rollmask=patch(station,'roll',(898,578,1090,677),[(917,606),(925,603),(1049,625),(1054,650),(1038,657),(915,631)]);station.convert('RGB').save(ROOT/stationpath,lossless=True,method=6)
# Entrance artwork includes its existing wood repair. Preserve original paperback.
overlaypath='public/brand/adventure/reading-books/station.webp';overlay=original(overlaypath);canvas=Image.new('RGBA',(1672,941));canvas.alpha_composite(overlay,(623,600));before=canvas.copy();maskb=patch(canvas,'entrance',(615,594,830,680),[(633,650),(667,612),(816,614),(824,622),(824,663),(800,674),(634,671)])
# Restore the EXACT real full-jacket cover pixels and paperback right fore-edge.
covermask=Image.new('L',canvas.size);d=ImageDraw.Draw(covermask);d.polygon([(790,647),(812,616),(677,612),(646,643)],fill=255);d.polygon([(790,647),(812,616),(812,622),(790,653)],fill=255);canvas=Image.composite(before,canvas,covermask)
# Long outward white binding: ONLY real source title/author raster, not generation.
jacket=Image.open(ROOT/'public/brand/adventure/reading-books/source-full-jacket.jpg').convert('RGBA');strip=Image.new('RGBA',(1440,60),'#f6f5eb');title=jacket.crop((629,230,648,533)).rotate(90,expand=True).resize((1025,52),Image.Resampling.LANCZOS);author=jacket.crop((628,582,649,708)).rotate(90,expand=True).resize((338,50),Image.Resampling.LANCZOS);strip.alpha_composite(title,(24,4));strip.alpha_composite(author,(1075,5))
def solve(A,B):
 m=[list(map(float,row))+[float(b)] for row,b in zip(A,B)]
 for i in range(len(m)):
  pivot=max(range(i,len(m)),key=lambda j:abs(m[j][i]));m[i],m[pivot]=m[pivot],m[i];v=m[i][i];m[i]=[x/v for x in m[i]]
  for j in range(len(m)):
   if j!=i:
    v=m[j][i];m[j]=[a-v*b for a,b in zip(m[j],m[i])]
 return [row[-1] for row in m]
def warp(source,q):
 A=[];B=[]
 for (u,v),(a,b) in zip(q,[(0,0),(source.width,0),(source.width,source.height),(0,source.height)]):A.extend([[u,v,1,0,0,0,-a*u,-a*v],[0,0,0,u,v,1,-b*u,-b*v]]);B.extend([a,b])
 im=source.transform(canvas.size,Image.Transform.PERSPECTIVE,solve(A,B),Image.Resampling.BICUBIC);m=Image.new('L',canvas.size);ImageDraw.Draw(m).polygon(q,fill=255);im.putalpha(ImageChops.multiply(im.getchannel('A'),m));canvas.alpha_composite(im)
warp(strip,[(646,643),(790,647),(790,653),(646,649)])
# New overlay keeps stable existing geometry and click target; crop expands only
# two native pixels at lower edge to retain leather corners/contact shadow.
# Keep authentic source-raster lettering at 3x optical sampling rather than
# throwing away its letter strokes at the 6px native binding thickness.
retina=canvas.resize((1672*3,941*3),Image.Resampling.LANCZOS)
A=[];B=[]
q=[(646*3,643*3),(790*3,647*3),(790*3,653*3),(646*3,649*3)]
for (u,v),(a,b) in zip(q,[(0,0),(strip.width,0),(strip.width,strip.height),(0,strip.height)]):A.extend([[u,v,1,0,0,0,-a*u,-a*v],[0,0,0,u,v,1,-b*u,-b*v]]);B.extend([a,b])
layer=strip.transform(retina.size,Image.Transform.PERSPECTIVE,solve(A,B),Image.Resampling.BICUBIC);m=Image.new('L',retina.size);ImageDraw.Draw(m).polygon(q,fill=255);layer.putalpha(ImageChops.multiply(layer.getchannel('A'),m));retina.alpha_composite(layer)
retina.crop((623*3,600*3,826*3,677*3)).save(ROOT/overlaypath,lossless=True,method=6)
retina.crop((620*3,600*3,830*3,680*3)).convert('RGB').save(OUT/'entrance-binding-retina.jpg',quality=98)
# Exact decoded-pixel preservation on original scene rasters outside supports.
receipts=[]
for name,base,prior,m in [('desk',desk,old,mask),('roll',station,stationold,rollmask)]:
 delta=ImageChops.difference(base.convert('RGB'),prior.convert('RGB'));outside=ImageChops.multiply(delta,ImageChops.invert(m.point(lambda v:255 if v else 0)).convert('RGB'));assert outside.getbbox() is None;receipts.append(dict(name=name,deltaBounds=delta.getbbox(),outsideSupportExact=True))
# Genuine cover identity, plus both remaining desk map stacks, byte-exact decoded.
assert ImageChops.difference(desk.crop((1274,540,1560,650)),old.crop((1274,540,1560,650))).getbbox() is None
assert ImageChops.difference(Image.composite(canvas,before,covermask),before).getbbox() is None
for name,im in [('desk',desk),('station',station)]:
 if name=='station':im=im.copy();im.alpha_composite(canvas.crop((623,600,826,677)),(623,600))
 im.convert('RGB').save(OUT/(name+'-after-native.jpg'),quality=96)
(OUT/'preservation.json').write_text(json.dumps(receipts,indent=2));print(receipts)
