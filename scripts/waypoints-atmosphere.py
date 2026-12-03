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
