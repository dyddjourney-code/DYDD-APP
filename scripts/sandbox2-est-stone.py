"""Source-preserving shallow hand-groove inscription, first right bridge-exit stone.
Run with pre-edit scene and destination WebP. No regenerated scene pixels.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import sys,json,random
im=Image.open(sys.argv[1]).convert('RGB'); original=im.copy()
S=8
m=Image.new('L',(1672*S,941*S)); d=ImageDraw.Draw(m)
# Imperfect single-stroke letters scratched into wet cement; perspective follows stone.
glyphs={
'E':[[(.85,0),(.06,.02),(0,1),(.86,.98)],[(.03,.47),(.68,.49)]],
'S':[[(.88,.08),(.53,0),(.13,.13),(.03,.36),(.32,.5),(.74,.58),(.9,.8),(.64,1),(.15,.94),(0,.82)]],
'T':[[(0,.02),(1,0)],[(.51,.02),(.47,1)]],
'2':[[(.02,.17),(.28,.01),(.68,0),(.91,.2),(.82,.42),(.04,.99),(.93,.97)]],
'0':[[(.49,0),(.12,.1),(0,.48),(.12,.86),(.45,1),(.82,.89),(.94,.48),(.82,.12),(.49,0)]],
'4':[[(.65,0),(.02,.66),(.98,.65)],[(.69,.2),(.67,1)]]}
x0,y0=1127,658.5
for i,c in enumerate('EST 2024'):
 if c==' ':continue
 for path in glyphs[c]:
  pts=[]
  for x,y in path:
   xx=x0+i*7.9+x*5.6+y*1.4; yy=y0+y*9.0+(xx-x0)*.052
   pts.append((round(xx*S),round(yy*S)))
  d.line(pts,fill=255,width=5,joint='curve')
m=m.resize(im.size,Image.Resampling.LANCZOS)
pass
# Dark recessed slit + quiet lower-right worn lip; no ink/paint or plaque.
rim=ImageChops.subtract(ImageChops.offset(m,0,1),m)
rng=random.Random(2024)
px=im.load(); mp=m.load(); rp=rim.load()
for yy in range(655,677):
 for xx in range(1124,1195):
  g=mp[xx,yy]/255; h=rp[xx,yy]/255; w=rng.uniform(.65,1)
  px[xx,yy]=tuple(max(0,min(255,int(v*(1-g*.46*w)+h*13))) for v in px[xx,yy])
im.save(sys.argv[2],lossless=True,method=6)
diff=ImageChops.difference(original,im); bounds=diff.getbbox()
assert bounds[0]>=1125 and bounds[1]>=656 and bounds[2]<=1193 and bounds[3]<=675,bounds
print(json.dumps({'native_size':im.size,'changed_bounds':bounds,'outside_bounds_pixel_exact':True,'method':'source-texture-preserving hand-stroked shallow groove; weathered lower rim','inscription':'EST 2024'}))
