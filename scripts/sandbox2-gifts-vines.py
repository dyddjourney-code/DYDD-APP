"""Source-only hanging-vine layers and narrow repairs; foundation scenes unchanged."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
from collections import deque
import json,math
out=Path('public/brand/trail-nature'); proof=Path('/home/openclaw/.openclaw/workspace/outputs/sandbox2-gifts-refinements-20261210');proof.mkdir(parents=True,exist_ok=True)
items=[('gifts-trail-vine','public/brand/trail-world/gifts-3.webp',(800,1067),(171,128,422,255),[(10,3),(23,42),(45,77),(68,93),(95,101),(121,100),(146,91),(170,72),(193,43),(214,16),(239,0)],4),('gifts-fire-vine','public/brand/trail-world/gifts-5.webp',(1200,675),(553,0,597,156),[(27,0),(20,18),(16,32),(19,48),(14,64),(20,81),(19,98),(22,113),(19,130),(24,147)],4)]
meta=[]
for name,source,plane,box,points,thickness in items:
 base=Image.open(source).convert('RGB').resize(plane,Image.Resampling.LANCZOS);crop=base.crop(box);w,h=crop.size
 mask=Image.new('L',(w,h));d=ImageDraw.Draw(mask);d.line(points,fill=255,width=thickness,joint='curve');mask=mask.filter(ImageFilter.GaussianBlur(.55))
 if name=='gifts-fire-vine':
  mask=Image.new('L',(w,h));poly=[(27,0),(35,15),(33,29),(40,37),(35,48),(43,52),(37,66),(30,68),(28,82),(38,90),(39,100),(33,99),(38,111),(36,119),(29,115),(28,129),(37,139),(37,150),(30,145),(27,155),(21,155),(20,145),(13,143),(13,133),(21,132),(22,119),(11,122),(13,114),(21,105),(12,108),(12,100),(22,89),(22,69),(17,65),(20,55),(24,49),(20,41),(25,32),(23,24),(26,10)]
  ImageDraw.Draw(mask).polygon(poly,fill=255)
  dark=Image.new('L',(w,h));dark.putdata([max(0,min(255,int((155-r)*12))) for r,g,b in crop.getdata()]);mask=ImageChops.multiply(mask,dark).filter(ImageFilter.GaussianBlur(.3))
 layer=crop.convert('RGBA');layer.putalpha(mask);layer.save(out/(name+'.png'))
 repairmask=mask.point(lambda a:255 if a>20 else 0).filter(ImageFilter.MaxFilter(3));known=[a==0 for a in repairmask.getdata()];pixels=list(crop.getdata());q=deque(i for i,k in enumerate(known) if k)
 while q:
  i=q.popleft();x=i%w;y=i//w
  for j in ([i-1] if x else [])+([i+1] if x<w-1 else [])+([i-w] if y else [])+([i+w] if y<h-1 else []):
   if not known[j]:known[j]=True;pixels[j]=pixels[i];q.append(j)
 repair=Image.new('RGB',(w,h));repair.putdata(pixels);repair=repair.filter(ImageFilter.GaussianBlur(.5)).convert('RGBA');repair.putalpha(repairmask);repair.save(out/(name+'-repair.png'))
 bg=Image.new('RGBA',(w,h),'#dac1d1');bg.alpha_composite(layer);bg.resize((w*3,h*3)).convert('RGB').save(proof/(name+'-mask.jpg'))
 meta.append(dict(name=name,box=box,plane=plane,source=source,alphaPixels=sum(a>0 for a in mask.getdata())))
(proof/'vine-source-proof.json').write_text(json.dumps(meta,indent=2))
