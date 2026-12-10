"""Sandbox2-only derivative. Preserve original Fruitful scene bytes."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
root=Path(__file__).resolve().parents[1]
out=root/'public/brand/fruit-cleanup';out.mkdir(exist_ok=True)
# Approved localized photographic restoration removes the ENTIRE original
# open book and bookmark ribbon before the closed branded book is seated.
im=Image.open(out/'unpacking-clean-bench.webp').convert('RGB')
cover=Image.open(root/'public/brand/environments/book-worn-leather-texture-20261125.webp').convert('RGB').resize((640,480),Image.Resampling.LANCZOS)
cover=cover.point(lambda v:int(v*.85))
d=ImageDraw.Draw(cover)
d.rounded_rectangle((15,15,625,465),12,outline='#c3a56c',width=3);d.rounded_rectangle((24,24,616,456),10,outline='#877449',width=1)
font='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
def text(y,s,size):
 f=ImageFont.truetype(font,size);d.text((320,y),s,font=f,fill='#e5cf9c',anchor='mt')
text(55,'DYDD – Field Notes',28)
icon=Image.open(root/'public/brand/tools/badge-icons/fruitlife-360-icon.png').convert('RGBA');icon.thumbnail((112,112));cover.paste(icon,(264,117),icon)
text(255,'Fruitful Life',54);text(324,'360',39)
d.line((157,391,483,391),fill='#b79c65',width=2)
# Perspective coefficients solve destination -> source without added dependencies.
dst=[(444,555),(689,530),(791,638),(491,674)];src=[(0,0),(640,0),(640,480),(0,480)]
a=[]
for (x,y),(u,v) in zip(dst,src):a.extend([[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]])
for i in range(8):
 p=max(range(i,8),key=lambda j:abs(a[j][i]));a[i],a[p]=a[p],a[i];z=a[i][i];a[i]=[v/z for v in a[i]]
 for j in range(8):
  if j!=i:
   z=a[j][i];a[j]=[v-z*w for v,w in zip(a[j],a[i])]
coeff=[row[-1] for row in a]
shadow=Image.new('RGBA',im.size);sd=ImageDraw.Draw(shadow);sd.polygon([(x+3,y+7) for x,y in dst],fill='#161b14bb');shadow=shadow.filter(ImageFilter.GaussianBlur(3));im=Image.alpha_composite(im.convert('RGBA'),shadow)
edge=ImageDraw.Draw(im)
edge.polygon([(491,674),(791,638),(791,645),(491,681)],fill='#c4ad78')
edge.line([(493,677),(789,641)],fill='#75603d',width=1)
edge.polygon([(444,555),(491,674),(491,681),(439,559)],fill='#35291c')
leather=cover.convert('RGBA').transform(im.size,Image.Transform.PERSPECTIVE,coeff,Image.Resampling.BICUBIC)
im=Image.alpha_composite(im,leather);im.convert('RGB').resize((1536,1024),Image.Resampling.LANCZOS).save(out/'unpacking-field-notes.webp',quality=95)
# Source-faithful generated watercolor panorama, retained as approved derivative.
# Keep the topographic illustration medium rather than regenerating vector terrain.
import base64
raster=out/'horizontal-topo.webp'
data=base64.b64encode(raster.read_bytes()).decode()
(out/'horizontal-trail.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 340"><image href="data:image/webp;base64,'+data+'" x="0" y="-30" width="1200" height="400" preserveAspectRatio="none"/></svg>')
