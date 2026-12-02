"""Presentation-only title repair; original room art remains byte-identical."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
root = Path(__file__).resolve().parents[1]
im = Image.open(root/'public/brand/environments/archive-closed-divine-design-20261125.webp').convert('RGB')
# Clone unlettered leather directly below the old gold lettering; feather edges.
box=(742,558,1012,581)
patch=im.crop((742,582,1012,605))
mask=Image.new('L',patch.size,0)
ImageDraw.Draw(mask).rectangle((4,4,266,19),fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(2))
im.paste(patch,box[:2],mask)
# Gold stamped lettering follows the shallow perspective of the actual cover.
letter=Image.new('RGBA',(260,62))
d=ImageDraw.Draw(letter)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',35)
d.text((130,27),'TRAILS',font=font,anchor='mm',fill=(199,156,70,235),stroke_width=0)
letter=letter.resize((184,20),Image.Resampling.LANCZOS)
im.paste(letter,(782,562),letter)
im.save(root/'public/brand/environments/archive-closed-trails-20261202.webp',lossless=True)
