"""Add a printed Gathering Guide label to the fifth cubby's existing contour booklet.
No generated replacement scene; every pixel outside the printed label is unchanged.
"""
from PIL import Image,ImageDraw,ImageFont,ImageChops
from pathlib import Path
import json,hashlib
root=Path('public/scenes/outfitter');out=Path('outputs/gathering-guide-20261219');out.mkdir(parents=True,exist_ok=True)
source=root/'room-continuity.webp';im=Image.open(source).convert('RGB');original=im.copy()
# The upright contour-map booklet behind the existing brass compass.
box=(875,229,924,280)
d=ImageDraw.Draw(im);d.rectangle(box,fill='#d9cba7',outline='#79613c',width=1);d.rectangle((878,232,921,277),outline='#b09a70',width=1)
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf';sans='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
for word,y,size,font in [('DYDD',239,7,sans),('Gathering',252,8,serif),('Guide',264,9,serif)]:d.text((899,y),word,font=ImageFont.truetype(font,size),fill='#3e3525',anchor='mm')
im.save(root/'room-gathering-guide.webp',lossless=True,method=6)
diff=ImageChops.difference(im,original);check=diff.copy();ImageDraw.Draw(check).rectangle(box,fill=0);assert check.getbbox() is None
im.crop((802,188,953,320)).resize((755,660)).save(out/'gathering-cubby-detail.png')
(out/'art-preservation.json').write_text(json.dumps({'source':str(source),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':'public/scenes/outfitter/room-gathering-guide.webp','outputSHA256':hashlib.sha256((root/'room-gathering-guide.webp').read_bytes()).hexdigest(),'printedLabelBounds':box,'outsideLabelChangedPixels':0,'originalAssetUnchanged':True,'method':'Deterministic printed cover label on existing contour booklet; original compass, timber, lighting and all other cubbies retained.'},indent=2))
