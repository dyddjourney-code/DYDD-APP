"""Original diffuse RGBA cup vapour; no paths, strokes, scene or water edits."""
from pathlib import Path
import math
import random
from PIL import Image, ImageFilter
random.seed(73461)
w,h=180,360
# Overlapping irregular soft puffs broaden away from the small cup-rim origin.
puffs=[(.50,.92,.075,.12,1),(.47,.77,.10,.13,.86),(.57,.62,.13,.15,.71),(.44,.46,.16,.13,.55),(.58,.29,.20,.14,.39),(.42,.13,.23,.12,.18)]
noise=Image.new('L',(18,36));noise.putdata([random.randrange(110,256) for _ in range(18*36)]);noise=noise.resize((w,h),Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(7))
rgba=Image.new('RGBA',(w,h));pixels=[]
for y in range(h):
 for x in range(w):
  density=sum(weight*math.exp(-.5*(((x/w-cx)/sx)**2+((y/h-cy)/sy)**2)) for cx,cy,sx,sy,weight in puffs)
  fade=min(1,y/30,(h-1-y)/18)
  alpha=min(142,round(112*density*fade*(.46+.54*noise.getpixel((x,y))/255)))
  pixels.append((246,244,231,max(0,alpha)))
rgba.putdata(pixels)
alpha=rgba.getchannel('A').filter(ImageFilter.GaussianBlur(3.2));rgba.putalpha(alpha)
path=Path(__file__).resolve().parents[1]/'public/brand/trail-nature/classroom-cup-vapour.png';rgba.save(path,optimize=True)
print(path.relative_to(Path(__file__).resolve().parents[1]),'alpha',alpha.getextrema())
