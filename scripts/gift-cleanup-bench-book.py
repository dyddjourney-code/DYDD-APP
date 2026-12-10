"""Sandbox2-only derivative: remove the source open book, restore timber, seat Field Notes.
Original scene and learner data are never modified. Pillow only; deterministic.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
root=Path(__file__).resolve().parents[1]
out=root/'public/brand/gift-cleanup';out.mkdir(exist_ok=True)
# Approved localized photographic restoration removes the source book/pencil.
# Original scene bytes stay untouched; no blurred stretched timber clone.
scene=Image.open(out/'further-study-clean-table.webp').convert('RGB')
# Closed stitched leather journal, using the same worn leather and authentic icon
# as the existing Journey/PD Field Notes treatment, projected onto the right bench.
cover=Image.open(root/'public/brand/environments/book-worn-leather-texture-20261125.webp').convert('RGB').resize((600,780))
cover=cover.point(lambda v:int(v*.67))
d=ImageDraw.Draw(cover);gold='#d9bd79'
d.rounded_rectangle((22,22,578,758),radius=18,outline=gold,width=3)
d.rounded_rectangle((35,35,565,745),radius=14,outline='#977f4e',width=2)
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
sans='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
d.text((300,125),'DYDD – Field Notes',anchor='mm',fill=gold,font=ImageFont.truetype(sans,32))
icon=Image.open(root/'public/brand/tools/badge-icons/spiritual-gifts-icon.png').convert('RGBA');icon.thumbnail((185,185));cover.paste(icon,((600-icon.width)//2,215),icon)
d.text((300,474),'Spiritual Gifts',anchor='mm',fill=gold,font=ImageFont.truetype(serif,50))
d.line((125,535,475,535),fill=gold,width=2)
# Map the book to a shallow bench-aligned parallelogram using a high-resolution affine warp.
# top-left (906,356), top-right (1014,360), bottom-left (949,385)
quad=(906,356,1014,360,1057,389,949,385)
a,b,c,e,f,g=108/600,43/780,906,4/600,29/780,356
det=a*f-b*e
coeff=(f/det,-b/det,(b*g-f*c)/det,-e/det,a/det,(e*c-a*g)/det)
book=cover.convert('RGBA').transform(scene.size,Image.Transform.AFFINE,coeff,Image.Resampling.BICUBIC)
shadow=Image.new('RGBA',scene.size);sd=ImageDraw.Draw(shadow);sd.polygon([(904,359),(1016,363),(1061,395),(948,390)],fill=(20,13,7,150));shadow=shadow.filter(ImageFilter.GaussianBlur(3))
base=scene.convert('RGBA');base.alpha_composite(shadow)
# Thin page block adds weight/contact rather than making the cover float.
pages=ImageDraw.Draw(base);pages.polygon([(949,385),(1057,389),(1057,393),(949,389)],fill='#b7a482');pages.line((949,389,1057,393),fill='#473320',width=2)
base.alpha_composite(book)
base.convert('RGB').save(out/'further-study-bench.webp',quality=96)
print(out/'further-study-bench.webp')
