"""Source-pixel atmosphere only: individual terminal leaves, static local repairs,
source flame alpha and an inner-water mask. Never animate terrain, props or sky."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
from collections import deque
import json
root=Path('public/brand/camp-circles');out=Path('outputs/camp-circles');meta=[];css=[]
for phone in [False,True]:
 base=Image.open(root/('portrait.webp' if phone else 'plateau.webp')).convert('RGB');W,H=base.size
 items=[('phone-leaf',(249,301,296,377),[(6,0),(24,9),(38,29),(46,47),(39,63),(34,75),(22,62),(6,44),(0,24)])] if phone else [('leaf-a',(658,49,699,98),[(15,0),(24,8),(33,20),(40,34),(34,48),(25,35),(17,27),(13,15)]),('leaf-b',(1269,41,1294,80),[(9,0),(20,5),(24,21),(15,38),(5,33),(0,20),(2,8)])]
 for name,(x,y,x2,y2),poly in items:
  crop=base.crop((x,y,x2,y2));w,h=crop.size;boundary=Image.new('L',(w,h));ImageDraw.Draw(boundary).polygon(poly,fill=255)
  alpha=Image.new('L',(w,h));alpha.putdata([max(0,min(255,(g-b-5)*15,(r-b-5)*15)) for r,g,b in crop.getdata()]);alpha=ImageChops.multiply(alpha,boundary).filter(ImageFilter.GaussianBlur(.35));layer=crop.convert('RGBA');layer.putalpha(alpha);layer.save(root/(name+'.png'))
  mask=alpha.point(lambda a:255 if a>12 else 0).filter(ImageFilter.MaxFilter(3));known=[v==0 for v in mask.getdata()];pixels=list(crop.getdata());q=deque(i for i,v in enumerate(known) if v)
  while q:
   i=q.popleft();xx=i%w;yy=i//w
   for j in ([i-1] if xx else [])+([i+1] if xx<w-1 else [])+([i-w] if yy else [])+([i+w] if yy<h-1 else []):
    if not known[j]:known[j]=True;pixels[j]=pixels[i];q.append(j)
  repair=Image.new('RGB',(w,h));repair.putdata(pixels);repair=repair.filter(ImageFilter.GaussianBlur(.6)).convert('RGBA');repair.putalpha(mask);repair.save(root/(name+'-repair.png'))
  review=Image.new('RGBA',(w,h),'#dbb8ce');review.alpha_composite(layer);review.resize((w*5,h*5)).convert('RGB').save(out/(name+'-boundary.jpg'))
  meta.append(dict(name=name,left=x/W*100,top=y/H*100,width=w/W*100,height=h/H*100,alphaPixels=sum(a>0 for a in alpha.getdata())))
  css.append('.plant[data-circles-plant='+name+']{left:'+str(x/W*100)+'%;top:'+str(y/H*100)+'%;width:'+str(w/W*100)+'%;height:'+str(h/H*100)+'%}')
 box=(480,851,553,964) if phone else (799,550,879,645)
 fire=base.crop(box);a=Image.new('L',fire.size);a.putdata([max(0,min(255,(r-190)*12,(g-80)*8,(r-b-65)*10)) for r,g,b in fire.getdata()]);a=a.filter(ImageFilter.GaussianBlur(.3));fire=fire.convert('RGBA');fire.putalpha(a);fire.save(root/('phone-flame.png' if phone else 'flame.png'))
 x,y,x2,y2=box;rule='.fire{left:'+str(x/W*100)+'%;top:'+str(y/H*100)+'%;width:'+str((x2-x)/W*100)+'%;height:'+str((y2-y)/H*100)+'%}'
 smoke='.smoke{left:49%;top:'+('39%;height:21%;width:10%' if phone else '37%;height:26%;width:8%')+'}.firelight{left:43%;top:'+('59%;height:7%;width:16%' if phone else '64%;height:9%;width:15%')+'}'
 css.append(('@media(max-width:700px){'+rule+smoke+'}') if phone else rule+smoke)
 # Conservative inner-water corridor: stop above near-bank plant tips, not at their roots.
 # Keep this stationary alpha mask separate from the translating river texture.
 poly=[(78,588),(191,575),(327,560),(451,545),(480,543),(430,547),(380,556),(330,566),(280,577),(230,588),(180,598),(130,606),(78,611)] if phone else [(205,368),(318,357),(460,347),(601,339),(700,330),(690,333),(630,342),(560,351),(490,356),(420,364),(350,369),(280,372),(205,376)]
 CW,CH=(800,1200) if phone else (1200,675);mask=Image.new('L',(W,H));ImageDraw.Draw(mask).polygon([(round(x*W/CW),round(y*H/CH)) for x,y in poly],fill=255);mask=mask.filter(ImageFilter.GaussianBlur(3));rgba=Image.new('RGBA',(W,H),'white');rgba.putalpha(mask);rgba.save(root/('phone-river-mask.png' if phone else 'river-mask.png'));base.save(root/('phone-river-texture.webp' if phone else 'river-texture.webp'),'WEBP',quality=92,method=6)
(root/'motion-geometry.json').write_text(json.dumps(meta,indent=2))
style=Path('components/camp-circles-clearing.module.css');before,_,after=style.read_text().partition('/* Source-registered geometry */');_,end,suffix=after.partition('/* End source-registered geometry */')
style.write_text(before+'/* Source-registered geometry */\n'+'\n'.join(css)+'\n/* End source-registered geometry */'+(suffix if end else '\n'))
print(json.dumps(meta))
