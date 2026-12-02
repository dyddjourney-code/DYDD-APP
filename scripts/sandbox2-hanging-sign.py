"""Isolate generated physical sign; do not repaint approved scene pixels.
Input: porch-sign-generated.png (1541x1021), generated from source crop
(1040,245,1410,490) of the unmodified 1672x941 Base Camp image.
Mask vertices are measured on a 1200x795 preview; output retains 370x245
registration, including two short chains and their beam mounting plates.
"""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
import sys
src=Path(sys.argv[1]); dst=Path(sys.argv[2])
im=Image.open(src).convert('RGBA');w,h=im.size
mask=Image.new('L',(w,h));d=ImageDraw.Draw(mask)
def poly(points):d.polygon([(round(x*w/1200),round(y*h/795)) for x,y in points],fill=255)
poly([(416,306),(429,296),(523,284),(717,278),(897,269),(926,273),(934,290),(936,395),(925,408),(884,411),(878,422),(587,427),(435,430),(419,416),(415,391)])
# Short chains and actual iron fixing plates, not floating CSS strokes.
poly([(466,213),(487,207),(497,211),(497,223),(486,225),(485,237),(482,248),(483,261),(480,272),(483,287),(480,304),(474,314),(469,306),(470,294),(472,278),(471,264),(474,251),(473,238),(477,225),(466,225)])
poly([(840,178),(866,173),(877,179),(876,190),(864,195),(864,208),(860,221),(863,235),(859,246),(862,260),(858,278),(855,291),(847,293),(845,284),(851,273),(850,262),(853,247),(851,235),(855,221),(853,207),(857,195),(842,195)])
mask=mask.filter(ImageFilter.GaussianBlur(.65*w/1200));im.putalpha(mask)
im=im.resize((370,245),Image.Resampling.LANCZOS);dst.parent.mkdir(parents=True,exist_ok=True);im.save(dst,quality=95,method=6)
base=Image.open('public/brand/sandbox2-jungle.webp').convert('RGBA');base.alpha_composite(im,(1040,245));base.convert('RGB').save(src.parent/'sign-source-composite.jpg',quality=95)
