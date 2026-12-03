"""Extract individual source leaves, with static per-pixel repairs; never move trunks/ground.
Artwork original is preserved byte-for-byte. All geometry uses the 1200x675 review plane.
"""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
from collections import deque
import json
root=Path('public/brand/live-clearing');out=Path('outputs/live-clearing')
portrait='--portrait' in __import__('sys').argv
base=Image.open(root/('portrait.webp' if portrait else 'clearing.webp')).convert('RGB');W,H=base.size
CW,CH=(800,1200) if portrait else (1200,675)
items=[('leaf-a',(316,18,344,61),[(12,8),(17,7),(23,12),(27,20),(25,28),(19,33),(10,36),(4,28),(1,20),(2,14),(8,10)]),('leaf-b',(974,176,1004,204),[(0,7),(5,1),(11,0),(14,4),(18,0),(25,1),(28,8),(26,16),(19,23),(13,27),(7,21),(2,15)])]
if portrait: items=[('phone-leaf-a',(590,541,623,577),[(12,1),(19,0),(29,7),(32,17),(28,23),(17,29),(9,35),(3,26),(0,15),(4,7)]),('phone-leaf-b',(145,115,192,160),[(15,0),(32,0),(35,13),(40,20),(34,31),(20,43),(18,36),(9,27),(12,15)])]
meta=[]
for name,box,poly in items:
 x,y,x2,y2=[round(v*(W/CW if i%2==0 else H/CH)) for i,v in enumerate(box)];crop=base.crop((x,y,x2,y2));w,h=crop.size
 mask=Image.new('L',(w,h));ImageDraw.Draw(mask).polygon([(round(a*W/CW),round(b*H/CH)) for a,b in poly],fill=255)
 # Polygon follows ONLY one terminal leaf. Soft alpha edge prevents a cut-paper seam.
 alpha=mask.filter(ImageFilter.GaussianBlur(.4));layer=crop.convert('RGBA');layer.putalpha(alpha);layer.save(root/(name+'.png'))
 repairmask=alpha.point(lambda a:255 if a>12 else 0).filter(ImageFilter.MaxFilter(3));known=[v==0 for v in repairmask.getdata()];pixels=list(crop.getdata());q=deque(i for i,v in enumerate(known) if v)
 while q:
  i=q.popleft();xx=i%w;yy=i//w
  for j in ([i-1] if xx else [])+([i+1] if xx<w-1 else [])+([i-w] if yy else [])+([i+w] if yy<h-1 else []):
   if not known[j]:known[j]=True;pixels[j]=pixels[i];q.append(j)
 repair=Image.new('RGB',(w,h));repair.putdata(pixels);repair=repair.filter(ImageFilter.GaussianBlur(.6)).convert('RGBA');repair.putalpha(repairmask);repair.save(root/(name+'-repair.png'))
 review=Image.new('RGBA',(w,h),'#dab1cf');review.alpha_composite(layer);review.resize((w*4,h*4)).convert('RGB').save(out/(name+'-boundary.jpg'))
 meta.append(dict(name=name,left=x/W*100,top=y/H*100,width=w/W*100,height=h/H*100))
(root/('phone-plants.json' if portrait else 'plants.json')).write_text(json.dumps(meta,indent=2))
print(json.dumps(meta))
# Source-fire alpha is used instead of synthetic CSS flames. Wood remains static.
source=Image.open(root/('portrait-source.png' if portrait else 'clearing-source.png')).convert('RGB');fw,fh=source.size
box=(378,749,419,809) if portrait else (577,382,625,436)
coords=tuple(round(v*(fw/CW if i%2==0 else fh/CH)) for i,v in enumerate(box));fire=source.crop(coords)
a=Image.new('L',fire.size);a.putdata([max(0,min(255,(r-200)*12,(g-90)*8,(r-b-75)*10)) for r,g,b in fire.getdata()]);a=a.filter(ImageFilter.GaussianBlur(.3));fire=fire.convert('RGBA');fire.putalpha(a);fire.save(root/('phone-flame.png' if portrait else 'flame.png'))
