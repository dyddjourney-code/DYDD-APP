from PIL import Image,ImageDraw,ImageFilter
import json
from PIL import ImageChops
from pathlib import Path
base=Image.open('public/brand/waypoints/overlook.webp').convert('RGBA').resize((1672,941),Image.Resampling.LANCZOS);w,h=base.size
r,g,b,_=base.split()
gold=ImageChops.subtract(r,b).point(lambda x:max(0,min(255,(x-25)*255/45)))
polys=[[(.35,.62),(.46,.62),(.5,.69),(.39,.7)],[(.46,.61),(.57,.59),(.62,.68),(.49,.71)],[(.57,.6),(.67,.57),(.71,.63),(.63,.7)],[(.66,.77),(.76,.68),(.82,.66),(.83,1),(.66,1)],[(.76,.65),(.87,.59),(.91,1),(.8,1)],[(.87,.56),(1,.48),(1,1),(.89,1)],[(0,.91),(.19,.94),(.3,1),(0,1)]]
for i,poly in enumerate(polys):
 mask=Image.new('L',(w,h));ImageDraw.Draw(mask).polygon([(int(x*w),int(y*h)) for x,y in poly],fill=255);mask=mask.filter(ImageFilter.GaussianBlur(7));alpha=ImageChops.multiply(mask,gold).point(lambda x:int(x*.88))
 layer=base.copy();layer.putalpha(alpha);layer.save(f'public/brand/waypoints/grass-{i}.webp',quality=88)
# Leaf canopy source-only extraction; no trunk or sky moves.
mask=Image.new('L',(w,h));ImageDraw.Draw(mask).polygon([(0,0),(.39*w,0),(.28*w,.16*h),(.12*w,.24*h),(0,.3*h)],fill=255)
leaf=ImageChops.multiply(ImageChops.subtract(r,b).point(lambda x:max(0,min(255,(x-20)*255/50))),ImageChops.subtract(g,b).point(lambda x:max(0,min(255,(x-10)*255/40))))
layer=base.copy();layer.putalpha(ImageChops.multiply(mask.filter(ImageFilter.GaussianBlur(5)),leaf).point(lambda x:int(x*.75)));layer.save('public/brand/waypoints/leaves.webp',quality=88)

# The overlook's midground shrub and right-hand tree remain in view on phones.
# Color-only alpha excludes blue sky; soft source-pixel masks exclude timber,
# path and cold ring. Separate pivot keeps woody bases quieter than leaf tips.
mask=Image.new('L',(w,h));draw=ImageDraw.Draw(mask)
for poly in [[(.34,.46),(.42,.46),(.49,.62),(.43,.68),(.34,.65)],[(.94,.33),(1,.33),(1,.75),(.96,.7),(.92,.54),(.88,.48)]]:
 draw.polygon([(int(x*w),int(y*h)) for x,y in poly],fill=255)
layer=base.copy();layer.putalpha(ImageChops.multiply(mask.filter(ImageFilter.GaussianBlur(10)),leaf).point(lambda x:int(x*.9)));layer.save('public/brand/waypoints/trees.webp',quality=90)

# Extract painted high cirrus, not opaque procedural cloud bars. Transparent
# blue sky and a broad feather ensure there is no rectangular crop boundary.
cloud=base.crop((650,45,1500,225)).convert('RGBA');cw,ch=cloud.size
alpha=Image.new('L',cloud.size);alpha.putdata([max(0,min(210,int((px[0]-px[2]+38)*10))) for px in cloud.getdata()])
edge=Image.new('L',cloud.size);ImageDraw.Draw(edge).ellipse((12,8,cw-12,ch-8),fill=255);edge=edge.filter(ImageFilter.GaussianBlur(20))
cloud=Image.new("RGBA",cloud.size,(247,245,234,0))
cloud.putalpha(ImageChops.multiply(alpha.filter(ImageFilter.GaussianBlur(.7)),edge));cloud.save('public/brand/waypoints/cloud-wisps.webp',quality=94)
