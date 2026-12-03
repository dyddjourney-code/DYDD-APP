"""Source-registered, small foliage cutouts; never animate a terrain-sized image.
Coordinates refer to the 1200x675 review plane. Repairs only replace alpha-selected
leaf pixels (nearest surrounding texture), never the source foundation asset.
Cloud extraction/assets are deliberately not touched.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from pathlib import Path
from collections import deque
import json
root=Path('public/brand/waypoints'); out=Path('outputs/waypoints-localized');out.mkdir(exist_ok=True,parents=True)
base=Image.open(root/'overlook.webp').convert('RGB').resize((1672,941),Image.Resampling.LANCZOS)
# Three terminal leaf clusters suspended against sky; no trunk/shelter/terrain.
items=[('leaf-a',(312,41,339,70),[(0,0),(16,0),(16,14),(23,20),(21,29),(0,29)]),('leaf-b',(366,41,393,61),[(0,0),(27,0),(27,20),(0,20)]),('leaf-c',(421,3,455,20),[(0,0),(34,0),(34,17),(0,17)]),('fern',(899,518,1043,625),[(0,30),(29,15),(64,0),(93,3),(144,9),(141,61),(112,100),(51,107),(17,91),(0,71)])]
meta=[]
for name,box,poly in items:
 x,y,x2,y2=[round(v*1672/1200) if i%2==0 else round(v*941/675) for i,v in enumerate(box)];crop=base.crop((x,y,x2,y2));w,h=crop.size
 boundary=Image.new('L',(w,h));ImageDraw.Draw(boundary).polygon([(round(a*1672/1200),round(b*941/675)) for a,b in poly],fill=255)
 if name=='leaf-c':
  boundary=Image.new('L',(w,h));d=ImageDraw.Draw(boundary)
  for ellipse in [(0,2,14,16),(21,7,34,17)]:d.ellipse(tuple(round(v*(1672/1200 if i%2==0 else 941/675)) for i,v in enumerate(ellipse)),fill=255)
 alpha=Image.new('L',(w,h));alpha.putdata([max(0,min(255,round(min((g-b-24)*14,(r-b-16)*14, (g-r*.80)*16 if name=='fern' else 255)))) for r,g,b in crop.getdata()]);alpha=ImageChops.multiply(alpha,boundary).filter(ImageFilter.GaussianBlur(.3))
 layer=crop.convert('RGBA');layer.putalpha(alpha);layer.save(root/(name+'.png'))
 # Static local repair. BFS pulls only surrounding, non-leaf texture into the
 # vacated leaf pixels. A 1px halo prevents source-leaf double edges while swaying.
 mask=alpha.point(lambda a:255 if a>20 else 0).filter(ImageFilter.MaxFilter(3));known=[v==0 for v in mask.getdata()];pixels=list(crop.getdata());q=deque(i for i,v in enumerate(known) if v)
 while q:
  i=q.popleft();xx=i%w;yy=i//w
  for j in ([i-1] if xx else [])+([i+1] if xx<w-1 else [])+([i-w] if yy else [])+([i+w] if yy<h-1 else []):
   if not known[j]:known[j]=True;pixels[j]=pixels[i];q.append(j)
 repair=Image.new('RGB',(w,h));repair.putdata(pixels);repair=repair.filter(ImageFilter.GaussianBlur(.6)).convert('RGBA');repair.putalpha(mask);repair.save(root/(name+'-repair.png'))
 # Human-review cutout on pink exposes collateral opaque sky/grass/object pixels.
 review=Image.new('RGBA',(w,h),'#cbb6c9');review.alpha_composite(layer);review.resize((w*4,h*4)).convert('RGB').save(out/(name+'-boundary.jpg'))
 meta.append(dict(name=name,left=x/1672*100,top=y/941*100,width=w/1672*100,height=h/941*100,bounds=[x,y,x2,y2],opaquePixels=sum(a>0 for a in alpha.getdata())))
(root/'localized-plants.json').write_text(json.dumps(meta,indent=2));print(json.dumps(meta))
