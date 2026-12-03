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
 poly(im,[d,c,lower[2],lower[3]],'#b6a586' if bible else '#c3b18e')
 poly(im,[a,d,lower[3],lower[0]],'#322b22' if bible else '#33402e')
 draw=ImageDraw.Draw(im)
 for t in [2,4,6]:
  if t<thickness:draw.line([(d[0]*S,(d[1]+t)*S),(c[0]*S,(c[1]+t)*S)],fill='#86795e',width=1)
 if bible:
  face=Image.new('RGBA',(664,1000),'#332b23');fd=ImageDraw.Draw(face);fd.rounded_rectangle((10,10,653,989),radius=16,outline='#736447',width=3)
  font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',49)
  fd.text((332,325),'HOLY BIBLE',anchor='mm',font=font,fill='#a3946c')
  fd.line((332,430,332,590),fill='#8c7d58',width=7);fd.line((285,480,379,480),fill='#8c7d58',width=7)
 else:face=ImageEnhance.Brightness(Image.open(OUT/'source-front.png').convert('RGBA')).enhance(.98)
 warp(im,face,q)
 draw.line([(x*S,y*S) for x,y in q+[q[0]]],fill='#6d694a',width=2)
 # Full-jacket left binding: source top-to-bottom follows the cover's long LEFT edge.
 if not bible:
  spine=ImageEnhance.Brightness(Image.open(OUT/'optical-spine.png').convert('RGBA')).enhance(1.0)
  warp(im,spine,[lower[0],a,d,lower[3]])
placements={
 'station':{'cover':[(656,609),(752,610),(762,651),(649,650)],'thickness':10,'bible':True},
 'classroom':{'cover':[(1221,598),(1298,606),(1342,655),(1241,646)],'thickness':10,'bible':False},
 'fieldkit':{'cover':[(245,718),(345,711),(354,801),(225,812)],'thickness':13,'bible':False},
 'desk':{'cover':[(180,620),(251,622),(259,661),(172,660)],'thickness':9,'bible':True}}
css=[]
background={'station':'ranger','classroom':'archive-closed-trails-20261202','fieldkit':'fieldkit-window-corner','desk':'ranger-desk-counter'}
for scene,p in placements.items():
 im=Image.new('RGBA',(1672*S,941*S));q=p['cover'];h=p['thickness']
 # A 25% larger trade paperback remains supported by the same tabletop,
 # with its front contact edge anchored. Thickness is 6–8% of binding length.
 cx=sum(x for x,y in q)/4;bottom_y=max(y for x,y in q)
 q=[(cx+(x-cx)*1.25,bottom_y+(y-bottom_y)*1.25) for x,y in q]
 under=None
 if p['bible']:
  # Shared contact plane: paperback underside q+h is the Bible top.
  cx=sum(x for x,y in q)/4;cy=sum(y for x,y in q)/4
  under=[(cx+(x-cx)*1.07,cy+(y-cy)*1.07+h) for x,y in q]
 bottom=shifted(under,7) if under else shifted(q,h)
 shadow=Image.new('RGBA',im.size);poly(shadow,shifted(bottom,1),(32,23,12,90));im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(1.6*S)))
 if under:book(im,under,7,True)
 # Turn the paperback so its authentic long binding faces the viewer.
 # Both books share the enlarged supported tabletop footprint.
 q=[q[3],q[0],q[1],q[2]]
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
