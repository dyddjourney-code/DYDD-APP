"""Source-faithful localized spine-facing Bible; pinned approved scene, lossless outside support."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import subprocess,io,json
R=Path(__file__).resolve().parents[1]; T='public/brand/environments/ranger-desk-counter.webp'
b=Image.open(io.BytesIO(subprocess.check_output(['git','show','71894bdd:'+T],cwd=R))).convert('RGB')
s=Image.open(R/'content/artwork/ranger-refinement/desk-spine-bible-generated.png').convert('RGB').resize((300,220),Image.Resampling.LANCZOS)
l=b.copy();l.paste(s,(1040,480));m=Image.new('L',b.size)
ImageDraw.Draw(m).polygon([(1101,551),(1227,551),(1270,595),(1271,660),(1228,675),(1102,637),(1086,611),(1091,581)],fill=255)
m=m.filter(ImageFilter.GaussianBlur(1.3));bound=Image.new('L',b.size);ImageDraw.Draw(bound).rectangle((1080,545,1273,679),fill=255);m=ImageChops.multiply(m,bound)
a=Image.composite(l,b,m);a.save(R/T,lossless=True,method=6)
d=ImageChops.difference(a,b);assert ImageChops.difference(a.crop((1274,0,1672,941)),b.crop((1274,0,1672,941))).getbbox() is None
out=Path('/home/openclaw/.openclaw/workspace/outputs/bible-spine-orientation-2026-12-07')
(out/'preservation.json').write_text(json.dumps({'baseline':'71894bdd','deltaBounds':d.getbbox(),'adjacentMapsExact':True,'outsideSupportExact':True},indent=2))
for name,im in [('before',b),('after',a)]:im.crop((1040,480,1340,700)).resize((1200,880)).save(out/(name+'-detail.jpg'),quality=97)
