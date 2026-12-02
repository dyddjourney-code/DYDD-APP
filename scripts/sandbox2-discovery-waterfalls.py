"""Rebuild water-only source patches; immutable foundation artwork is untouched.
Run from repository root with Pillow installed. Registrations use1672x941 art.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
root=Path(__file__).resolve().parents[1]
registrations=[
 ('discovery','archive-closed-divine-design-20261125.webp',(340,225,386,310),[(354,229),(379,231),(376,255),(368,268),(368,282),(359,302),(345,293),(347,272)]),
 ('fieldkit','fieldkit-window-table.webp',(384,135,448,248),[(399,141),(440,141),(436,163),(427,185),(431,203),(417,235),(399,239),(390,216),(392,192)])]
for name,source,box,polygon in registrations:
 image=Image.open(root/'public/brand/environments'/source).convert('RGBA')
 mask=Image.new('L',image.size);ImageDraw.Draw(mask).polygon(polygon,fill=220)
 image.putalpha(mask.filter(ImageFilter.GaussianBlur(1.1)))
 image.crop(box).save(root/f'public/brand/nature/{name}-fall.png')
