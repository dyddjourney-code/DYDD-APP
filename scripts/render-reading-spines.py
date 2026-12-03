"""Restrained title-only bindings: no verified full-wrap/spine source exists.
Plain green cloth follows the approved cover palette, not claimed publisher art.
Coordinates are native 1672x941 scene pixels. Books lie flat, spines toward viewer.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random,json
def solve(A,B):
 m=[list(map(float,row))+[float(b)] for row,b in zip(A,B)]
 for i in range(len(m)):
  pivot=max(range(i,len(m)),key=lambda j:abs(m[j][i]));m[i],m[pivot]=m[pivot],m[i]
  v=m[i][i];m[i]=[x/v for x in m[i]]
  for j in range(len(m)):
   if j!=i:
    v=m[j][i];m[j]=[a-v*b for a,b in zip(m[j],m[i])]
 return [row[-1] for row in m]
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/brand/adventure/reading-books'
S=4
font='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
def polygon(im,pts,fill): ImageDraw.Draw(im).polygon([(round(x*S),round(y*S)) for x,y in pts],fill=fill)
def binding(im,x,y,w,depth,h,bible=False):
 # Outward spine horizontal; parallel projected back edge follows tabletop.
 slant=-10
 front=[(x,y),(x+w,y+slant),(x+w,y+slant+h),(x,y+h)]
 top=[(x+depth*.42,y-depth),(x+w-depth*.18,y-depth+slant),(x+w,y+slant),(x,y)]
 polygon(im,top,'#3d3a25' if bible else '#314739')
 if not bible:
  cover=Image.open(ROOT/'public/brand/dydd-book-cover.webp').convert('RGBA')
  # Inverse projective mapping: genuine approved cover, never a fabricated wrap.
  dst=[(a*S,b*S) for a,b in top];src=[(0,0),(cover.width,0),(cover.width,cover.height),(0,cover.height)]
  A=[];B=[]
  for (u,v),(a,b) in zip(dst,src):
   A.extend([[u,v,1,0,0,0,-a*u,-a*v],[0,0,0,u,v,1,-b*u,-b*v]]);B.extend([a,b])
  coeff=solve(A,B);mapped=cover.transform(im.size,Image.Transform.PERSPECTIVE,coeff,Image.Resampling.BICUBIC)
  # Match the room's warm, subdued illumination.
  from PIL import ImageEnhance
  mapped=ImageEnhance.Brightness(mapped).enhance(.68);im.alpha_composite(mapped)
 # Subtle woven grain under ambient warm light.
 rng=random.Random(73 if bible else 42)
 tex=Image.new('RGBA',im.size);d=ImageDraw.Draw(tex)
 for _ in range(int(w*depth/2)):
  px=rng.uniform(x,x+w);py=rng.uniform(y-depth,y)
  d.point((int(px*S),int(py*S)),fill=(180,154,102,rng.randint(8,30)))
 mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon([(int(a*S),int(b*S)) for a,b in top],fill=255);tex.putalpha(Image.composite(tex.getchannel('A'),Image.new('L',im.size),mask));im.alpha_composite(tex)
 polygon(im,[(x+w-depth*.18,y-depth+slant),(x+w+2,y+slant+2),(x+w+2,y+slant+h-2),(x+w,y+slant+h),(x+w,y+slant)],'#b1a182')
 polygon(im,front,'#352a20' if bible else '#24382b')
 d=ImageDraw.Draw(im)
 for offset,color in [(0,'#7e7450'),(h-1,'#18251c')]: d.line([(int(x*S),int((y+offset)*S)),(int((x+w)*S),int((y+slant+offset)*S))],fill=color,width=S)
 # Spine label is deliberately factual, no invented logos or publisher marks.
 title='HOLY BIBLE' if bible else 'DISCOVER YOUR DIVINE DESIGN'
 strip=Image.new('RGBA',(int(w*S),int(h*S)));sd=ImageDraw.Draw(strip);f=ImageFont.truetype(font,int((h*.41)*S));bb=sd.textbbox((0,0),title,font=f);tw=bb[2];sd.text(((w*S-tw)/2,(h*S-(bb[3]-bb[1]))/2-bb[1]),title,font=f,fill='#c5b481')
 strip=strip.transform((int(w*S),int((h+abs(slant))*S)),Image.Transform.AFFINE,(1,0,0,slant/w,1,0),Image.Resampling.BICUBIC)
 im.alpha_composite(strip,(int(x*S),int((y+slant)*S)))
 for dx in [8,w-9]: d.line([(int((x+dx)*S),int((y+slant*dx/w+3)*S)),(int((x+dx)*S),int((y+slant*dx/w+h-3)*S))],fill='#9c8b60',width=S)
# Bounding rectangles and physically contained footprints, kept away from front edges.
placements={'station':(590,675,275,38,17,True),'classroom':(1110,642,310,64,21,False),'fieldkit':(155,815,235,65,22,False),'desk':(170,625,260,53,19,True)}
css=[]
for scene,(x,y,w,depth,h,bible) in placements.items():
 im=Image.new('RGBA',(1672*S,941*S));bottom=y+(26 if bible else h)
 shadow=Image.new('RGBA',im.size);polygon(shadow,[(x-4,bottom-4),(x+w+6,bottom-14),(x+w+8,bottom+5),(x-4,bottom+13)],(28,21,12,120));im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(3*S)))
 if bible: binding(im,x-5,y,w+10,depth+8,26,True);binding(im,x+5,y-22,w-10,depth,18)
 else: binding(im,x,y,w,depth,h)
 box=im.getbbox();im=im.crop(box).resize(((box[2]-box[0])//S,(box[3]-box[1])//S),Image.Resampling.LANCZOS);im.save(OUT/f'{scene}.webp',lossless=True)
 left,top=box[0]/S,box[1]/S
 css.append(f'.{scene} {{ left: {left/1672*100:.8f}%; top: {top/941*100:.8f}%; width: {im.width/1672*100:.8f}%; height: {im.height/941*100:.8f}%; }}')
p=ROOT/'components/ranger-reading-book.module.css';old=p.read_text();p.write_text(old[:old.index('.station {')]+'\n'.join(css)+'\n')
# Remove ALL alpha from rejected right-post specimen, retaining only approved sill/fern.
p=ROOT/'public/brand/environments/ranger-natural-history-overlay.webp';im=Image.open(p).convert('RGBA');ImageDraw.Draw(im).rectangle((1305,95,1365,265),fill=(0,0,0,0));im.save(p,lossless=True)
print(json.dumps(placements))
