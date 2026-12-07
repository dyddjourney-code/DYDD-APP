"""Rebuild approved source-only physical layers. No image generation or scene edits."""
from PIL import Image, ImageDraw
from pathlib import Path
R=Path(__file__).resolve().parents[1];S=R/'content/artwork/deedee-ranger';O=R/'public/brand/adventure/ranger'
im=Image.open(S/'deedee-source.png').convert('RGBA');im.putalpha(Image.open(S/'deedee-matte.png'));im.save(O/'deedee.webp',lossless=True,method=6)
b=Image.open(S/'board-source.png').convert('RGBA');b.alpha_composite(b.crop((170,0,226,23)),(98,0));m=Image.new('L',b.size,255);ImageDraw.Draw(m).rectangle((21,23,622,277),fill=0);b.putalpha(m);b.save(O/'board-frame.webp',lossless=True,method=6)
for name in ['left','right']:Image.open(S/(name+'-support-source.png')).save(O/(name+'-support.webp'),lossless=True,method=6)
print('Source-only layers rebuilt; original desk artwork untouched; no baked FAQ text.')
