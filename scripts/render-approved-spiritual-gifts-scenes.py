from pathlib import Path
from PIL import Image
r=Path('/home/openclaw/.openclaw/workspace/projects/dydd-sandbox2')
p=Path('/home/openclaw/.openclaw/media/tool-image-generation/spiritual-gifts-descending-trail-corrected---00f55c1c-9fc0-4175-9c7b-40372880fefd.png')
im=Image.open(p).convert('RGB');scale=im.width/1200
out=r/'public/brand/spiritual-gifts-approved';out.mkdir(exist_ok=True)
boxes=[(9,309,399,522),(408,309,791,522),(803,309,1190,522),(9,550,399,773),(408,550,791,773),(803,550,1190,773)]
for i,b in enumerate(boxes): im.crop(tuple(round(v*scale) for v in b)).save(out/f'scene-{i+1}.webp',quality=94)
# Approved flat map. Clone out only the three illustrative completion checks;
# genuine progress is rendered separately from the learner checklist.
mp=im.crop(tuple(round(v*scale) for v in (14,80,1186,250)))
for x,y in [(222,121),(370,166),(556,186)]:
 x=round((x-14)*scale);y=round((y-80)*scale);d=round(10*scale)
 patch=mp.crop((x-d,y-3*d,x+d,y-d));mp.paste(patch,(x-d,y-d))
mp.save(out/'descending-map.webp',quality=95)

from PIL import ImageDraw,ImageFont,ImageFilter
p=out/'descending-map.webp';mp=Image.open(p).convert('RGB')
# Source concept highlights stop4; replace that small halo with nearby approved
# contour texture, feathering the boundary, before neutral numbered markers.
box=tuple(round(v*scale) for v in (658,77,718,137));patch=mp.crop(tuple(round(v*scale) for v in (598,70,658,130)))
mask=Image.new('L',patch.size,0);md=ImageDraw.Draw(mask);md.ellipse((2,2,patch.width-2,patch.height-2),fill=255);mask=mask.filter(ImageFilter.GaussianBlur(round(3*scale)));mp.paste(patch,(box[0],box[1]),mask)
d=ImageDraw.Draw(mp);d.line([(round(657*scale),round(103*scale)),(round(719*scale),round(110*scale))],fill='#e4b54c',width=round(4*scale))
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',round(14*scale))
for i,(x,y) in enumerate([(210,112),(358,157),(544,176),(702,187),(854,202),(1026,219)]):
 x=(x-14)*scale;y=(y-80)*scale;rr=21*scale;d.ellipse((x-rr,y-rr,x+rr,y+rr),fill='#e7d7a8');rr=13*scale;d.ellipse((x-rr,y-rr,x+rr,y+rr),fill='#f8efcf',outline='#6c704c',width=2);d.text((x,y),str(i+1),font=font,fill='#31472f',anchor='mm')
mp.save(p,quality=95)
