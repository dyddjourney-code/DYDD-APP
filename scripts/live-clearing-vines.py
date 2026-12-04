"""Extract the actual hanging source vine, with static per-pixel repairs; never move trunks/ground.
Artwork original is preserved byte-for-byte. All geometry uses the 1200x675 review plane.
"""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
from collections import deque
import json
root=Path('public/brand/live-clearing');out=Path('outputs/live-pan-vines')
out.mkdir(parents=True,exist_ok=True)
base=Image.open(root/'clearing.webp').convert('RGB');W,H=base.size
CW,CH=1200,675
items=[('vine-a',(809,40,833,177),[(9,0),(14,0),(14,17),(12,27),(12,40),(17,40),(18,47),(14,46),(14,64),(12,70),(16,82),(16,95),(23,110),(23,119),(20,116),(14,103),(14,127),(21,137),(16,137),(10,130),(10,105),(7,103),(7,92),(10,87),(10,76),(5,81),(3,80),(7,71),(9,66),(9,48),(3,52),(0,51),(4,43),(9,42),(9,34),(4,34),(3,40),(2,38),(3,31),(8,27),(9,17)])]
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
(root/'vines.json').write_text(json.dumps(meta,indent=2))
print(json.dumps(meta))
