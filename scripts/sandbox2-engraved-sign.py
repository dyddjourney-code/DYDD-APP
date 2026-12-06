"""Composite only the original two board faces; all pixels outside masks stay exact.
Input is gpt-image-2 crop edit of source rect (280,400,500,590).
Run against original a31998c public/brand/sandbox2-jungle.webp.
"""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import sys,json
base=Image.open(sys.argv[1]).convert('RGB')
gen=Image.open(sys.argv[2]).convert('RGB').resize((880,760),Image.Resampling.LANCZOS)
mask=Image.new('L',(880,760));d=ImageDraw.Draw(mask)
# Inset board faces; retain silhouettes, moss fringe, vertical post and foliage.
d.polygon([(261,284),(613,320),(652,379),(611,423),(250,392),(236,347)],fill=255)
d.polygon([(174,540),(577,499),(612,543),(576,604),(174,650)],fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(1.2))
patch=gen.resize((220,190),Image.Resampling.LANCZOS);mask=mask.resize((220,190),Image.Resampling.LANCZOS)
original=base.copy();base.paste(patch,(280,400),mask)
base.save(sys.argv[3],lossless=True,method=6)
diff=ImageChops.difference(original,base);print(json.dumps({'dimensions':base.size,'changed_bounds':diff.getbbox(),'outside_crop_exact':diff.crop((0,0,1672,400)).getbbox() is None}))
base.save('outputs/engraved-sign/after.png');base.crop((280,400,500,590)).resize((880,760)).save('outputs/engraved-sign/after-crop.png')
