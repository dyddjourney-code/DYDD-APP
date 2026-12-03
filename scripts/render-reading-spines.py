"""Small portrait paperbacks in the actual tabletop perspective.
Authentic full-jacket cover and optical-size source-raster spine, never retyped.
The four ordered corners are cover TL, TR, BR, BL; long binding is the LEFT
edge, never the short edge facing the viewer. Native scene plane 1672x941.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageFont
import json
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'public/brand/adventure/reading-books';S=3
(ROOT/'outputs').mkdir(exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
# Verified full-jacket panel boundaries in the user-supplied 1280x939 raster.
jacket=Image.open(OUT/'source-full-jacket.jpg').convert('RGBA')
assert jacket.size==(1280,939)
jacket.crop((657,0,1280,939)).save(OUT/'source-front.png')
jacket.crop((620,0,657,939)).save(OUT/'source-spine.png')
# Optical-size binding treatment: exact source lettering, with blank margins
# reduced for a small illustrated prop. No generated or substituted type.
optical=Image.new('RGBA',(37,939),(247,247,237,255))
title=jacket.crop((629,230,648,533)).resize((29,685),Image.Resampling.LANCZOS)
optical.alpha_composite(title,(4,45))
author=jacket.crop((628,582,649,708)).resize((21,126),Image.Resampling.LANCZOS)
optical.alpha_composite(author,(8,775))
optical.save(OUT/'optical-spine.png')

def solve(A,B):
 m=[list(map(float,row))+[float(b)] for row,b in zip(A,B)]
 for i in range(len(m)):
  pivot=max(range(i,len(m)),key=lambda j:abs(m[j][i]));m[i],m[pivot]=m[pivot],m[i]
  v=m[i][i];m[i]=[x/v for x in m[i]]
  for j in range(len(m)):
   if j!=i:
    v=m[j][i];m[j]=[a-v*b for a,b in zip(m[j],m[i])]
 return [row[-1] for row in m]
def poly(im,p,c):ImageDraw.Draw(im).polygon([(round(x*S),round(y*S)) for x,y in p],fill=c)
def warp(im,source,q):
 dst=[(x*S,y*S) for x,y in q];src=[(0,0),(source.width,0),(source.width,source.height),(0,source.height)];A=[];B=[]
 for (u,v),(a,b) in zip(dst,src):
  A.extend([[u,v,1,0,0,0,-a*u,-a*v],[0,0,0,u,v,1,-b*u,-b*v]]);B.extend([a,b])
 layer=source.transform(im.size,Image.Transform.PERSPECTIVE,solve(A,B),Image.Resampling.BICUBIC)
 mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(dst,fill=255);layer.putalpha(Image.composite(layer.getchannel('A'),Image.new('L',im.size),mask));im.alpha_composite(layer)
def shifted(q,dy):return [(x,y+dy) for x,y in q]
def book(im,q,thickness,bible=False):
 # Contact at the bottom face; front short edge is paper, left long edge binding.
 a,b,c,d=q;lower=shifted(q,thickness)
 # Both exposed fore-edge/page faces, plus a continuous lower cover lip.
 # This approved projection faces the viewer along a->b (right) and a->d
 # (binding), not the hidden d->c edge of a conventional screen rectangle.
 poly(im,shifted(q,thickness+1.2),'#30271f' if bible else '#454c35')
 poly(im,[a,b,lower[1],lower[0]],'#d3c6a4' if bible else '#e2d7b8')
 poly(im,[d,c,lower[2],lower[3]],'#b6a586' if bible else '#c3b18e')
 poly(im,[a,d,lower[3],lower[0]],'#322b22' if bible else '#33402e')
 draw=ImageDraw.Draw(im)
 for t in [2,4,6]:
  if t<thickness:draw.line([(a[0]*S,(a[1]+t)*S),(b[0]*S,(b[1]+t)*S)],fill='#ad9f7e',width=1)
 if bible:
  face=Image.new('RGBA',(664,1000),'#332b23');fd=ImageDraw.Draw(face);fd.rounded_rectangle((10,10,653,989),radius=16,outline='#736447',width=3)
  font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',49)
  fd.text((332,325),'HOLY BIBLE',anchor='mm',font=font,fill='#a3946c')
  fd.line((332,430,332,590),fill='#8c7d58',width=7);fd.line((285,480,379,480),fill='#8c7d58',width=7)
 else:face=ImageEnhance.Brightness(Image.open(OUT/'source-front.png').convert('RGBA')).enhance(.98)
 warp(im,face,q)
 draw.line([(x*S,y*S) for x,y in q+[q[0]]],fill='#6d694a',width=2)
 # Full-jacket left binding: source top-to-bottom follows the cover's long LEFT edge.
 if bible:
  spine=Image.new('RGBA',(90,1000),'#30271f'); label=Image.new('RGBA',(1000,90));ld=ImageDraw.Draw(label);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',56);ld.text((500,44),'HOLY BIBLE',anchor='mm',font=font,fill='#d4bf80',stroke_width=0);warp(im,label,[d,a,lower[0],lower[3]])
 else:
  spine=ImageEnhance.Brightness(Image.open(OUT/'optical-spine.png').convert('RGBA')).enhance(1.0).rotate(90,expand=True)
  warp(im,spine,[d,a,lower[0],lower[3]])
# Portrait 623:939 jackets on each tabletop. Binding is the long outward edge
# (a -> d); all stacked covers use exactly the same orientation and projection.
placements={
 'station':{'cover':[(790,647),(812,616),(677,612),(646,643)],'thickness':6,'bible':True}}

css=[]
background={'station':'ranger','classroom':'archive-closed-trails-20261202','fieldkit':'fieldkit-window-corner','desk':'ranger-desk-counter'}
for scene,p in placements.items():
 im=Image.new('RGBA',(1672*S,941*S));q=p['cover'];h=p['thickness']
 if scene=='station':
  # Remove the conflicting baked leather journal with adjacent, same-plane
  # wood before laying down the coherent Bible/paperback stack.
  bg=Image.open(ROOT/'public/brand/environments/ranger.webp').convert('RGBA')
  patch=bg.crop((762,600,824,653)).resize((134*S,53*S),Image.Resampling.BICUBIC)
  matte=Image.new('L',patch.size);ImageDraw.Draw(matte).rectangle((2*S,2*S,132*S,51*S),fill=255);patch.putalpha(matte.filter(ImageFilter.GaussianBlur(1.3*S)));im.alpha_composite(patch,(623*S,600*S))
 # Thin paperback construction, with an explicit physical tabletop footprint.
 cx=sum(x for x,y in q)/4;bottom_y=max(y for x,y in q)
 # Native geometry is explicit, not an arbitrary enlargement.
 q=list(q)
 under=None
 if p['bible']:
  # Shared contact plane: paperback underside q+h is the Bible top.
  cx=sum(x for x,y in q)/4;cy=sum(y for x,y in q)/4
  under=[(cx+(x-cx)*1.13,cy+(y-cy)*1.13+h+1) for x,y in q]
 bottom=shifted(under,16) if under else shifted(q,h)
 shadow=Image.new('RGBA',im.size);poly(shadow,shifted(bottom,1),(32,23,12,90));im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(1.6*S)))
 if under:book(im,under,16,True)
 # Paperback and Bible share the exact same long-edge binding direction.
 # Do not rotate the top independently of its Bible support.
 book(im,q,h)
 # Preserve small source lettering through native downsampling.
 im=im.filter(ImageFilter.UnsharpMask(radius=.35*S,percent=70,threshold=2))
 box=im.getbbox();small=im.crop(box).resize((round((box[2]-box[0])/S),round((box[3]-box[1])/S)),Image.Resampling.LANCZOS);small.save(OUT/f'{scene}.webp',lossless=True)
 left,top=box[0]/S,box[1]/S
 css.append(f'.{scene} {{ left: {left/1672*100:.8f}%; top: {top/941*100:.8f}%; width: {small.width/1672*100:.8f}%; height: {small.height/941*100:.8f}%; }}')
 # Source-native composites for independent physical geometry inspection.
 bg=Image.open(ROOT/f'public/brand/environments/{background[scene]}.webp').convert('RGBA');bg.alpha_composite(im.resize(bg.size,Image.Resampling.LANCZOS));bg.convert('RGB').save(ROOT/f'outputs/authentic-{scene}.jpg',quality=95)
p=ROOT/'components/ranger-reading-book.module.css';old=p.read_text();p.write_text(old[:old.index('.station {')]+'\n'.join(css)+'\n')
print(json.dumps(placements))
