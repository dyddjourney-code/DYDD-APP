"""Register the isolated timber sign to the forward gable crossbeam.

Input is the approved 370x245 transparent sign (pre-roof registration), not
scene artwork. Output keeps the image-space bounds (1040,190,370,300)
so camera, entrance targets, and approved background remain untouched.
Roof front beam runs approximately (1100,247) to (1360,210): its face rises
rightward. The sign's grain/type, chains, plates and edge shading share that
plane; the front beam's two mounting points are (1160,241)/(1296,217).
"""
from PIL import Image, ImageEnhance, ImageFilter
import sys
src, dst = sys.argv[1:3]
im = Image.open(src).convert('RGBA')
assert im.size == (370,245)
# x'=1.15x-47.2; y'=y-.12x+4.36. Existing slight perspective
# plus this source-plane shear follows the beam rather than screen horizontal.
registered = im.transform((370,300), Image.Transform.AFFINE,
    (1/1.15,0,47.2/1.15,.12/1.15,1,-4.36+.12*47.2/1.15),
    Image.Resampling.BICUBIC)
# New position is above the porch lamps: retain sunlit right edge, reduce
# the previous warm lamp spill. Never paint light into the approved scene.
alpha = registered.getchannel('A')
registered = ImageEnhance.Color(registered).enhance(.92)
registered = ImageEnhance.Brightness(registered).enhance(.96)
registered.putalpha(alpha)
# Soft short cast shadow from the physical sign/chain silhouette, placed on
# the recessed shutter plane behind the forward gable, not at its old height.
shadow = Image.new('RGBA',(370,300),(28,25,17,0))
shadow.putalpha(alpha.point(lambda a: round(a*.25)).filter(ImageFilter.GaussianBlur(1.5)))
shifted = Image.new('RGBA',(370,300))
shifted.alpha_composite(shadow,(4,5))
shifted.alpha_composite(registered)
shifted.save(dst,quality=96,method=6)
