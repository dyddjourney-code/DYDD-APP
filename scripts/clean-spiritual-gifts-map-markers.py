"""Remove decorative stop numerals, preserving the approved contour artwork."""
from pathlib import Path
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parents[1]
p=root/'public/brand/spiritual-gifts-approved/descending-map.webp'
im=Image.open(p).convert('RGB');s=im.width/1172
d=ImageDraw.Draw(im)
for x,y in [(210,112),(358,157),(544,176),(702,187),(854,202),(1026,219)]:
    x=(x-14)*s;y=(y-80)*s;r=10*s
    d.ellipse((x-r,y-r,x+r,y+r),fill='#f8efcf')
    r=3*s;d.ellipse((x-r,y-r,x+r,y+r),fill='#435537')
im.save(p,quality=95)
