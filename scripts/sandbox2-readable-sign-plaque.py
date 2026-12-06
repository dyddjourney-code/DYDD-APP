"""Deterministic local paint/bronze edit. Input MUST be approved pre-stone 386cdbf scene."""
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
import random,sys,json,math
im=Image.open(sys.argv[1]).convert('RGB'); before=im.copy(); gray=im.convert('L'); mask=Image.new('L',im.size);d=ImageDraw.Draw(mask)
d.polygon([(344,474),(432,484),(432,499),(344,489)],fill=255)
d.polygon([(322,541),(421,530),(421,545),(322,557)],fill=255)
rng=random.Random(2024);px=im.load()
# Keep the existing engraved glyph geometry and grain; aged warm-white pigment in recesses.
for y in range(470,559):
 for x in range(320,435):
  if mask.getpixel((x,y)):
   v=gray.getpixel((x,y)); a=max(0,min(1,(77-v)/23))*.94*rng.uniform(.85,1)
   px[x,y]=tuple(round(c*(1-a)+p*a) for c,p in zip(px[x,y],(207,203,185)))
# Small two-line bronze plate bolted to the broad front face of the nearest right bridge post,
# below its rope knot. Supersampled material, scratches, edge patina, relief and slotted screws.
S=6;W,H=64,46; plate=Image.new('RGBA',(W*S,H*S)); q=ImageDraw.Draw(plate)
q.rounded_rectangle((1*S,1*S,63*S,45*S),radius=3*S,fill=(39,35,23),outline=(64,54,34),width=S)
q.rounded_rectangle((2*S,2*S,62*S,44*S),radius=2*S,fill=(106,83,48),outline=(158,133,86),width=S)
for y in range(3*S,44*S):
 for x in range(3*S,62*S):
  edge=min(x/S-2,62-x/S,y/S-2,44-y/S); n=rng.gauss(0,5); pat=max(0,1-edge/8)*(.3+.7*rng.random())
  col=(106+n-30*pat,84+n+4*pat,49+n+12*pat)
  plate.putpixel((x,y),tuple(int(max(0,min(255,c))) for c in col)+(255,))
q=ImageDraw.Draw(plate);font='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
for text,y,size in [('EST.',7,11),('2024',22,14)]:
 f=ImageFont.truetype(font,size*S);box=q.textbbox((0,0),text,font=f);x=(W*S-(box[2]-box[0]))/2
 q.text((x+.55*S,y*S+.7*S),text,font=f,fill=(35,30,21),stroke_width=1)
 q.text((x,y*S),text,font=f,fill=(207,188,139))
for x,y in [(7,7),(57,7),(7,39),(57,39)]:
 q.ellipse(((x-2)*S,(y-2)*S,(x+2)*S,(y+2)*S),fill=(32,31,21))
 q.ellipse(((x-1.6)*S,(y-1.6)*S,(x+1.6)*S,(y+1.6)*S),fill=(143,126,84),outline=(170,151,103),width=2)
 q.line(((x-1)*S,(y-.5)*S,(x+1)*S,(y+.5)*S),fill=(44,43,29),width=3)
for _ in range(110):
 x=rng.randrange(4*S,60*S);y=rng.randrange(4*S,43*S)
 q.line((x,y,x+rng.randrange(1,8),y+1),fill=(81,79,52,170),width=1)
plate=plate.resize((64,46),Image.Resampling.LANCZOS)
# Slight perspective rise follows this post's front face; localized contact shadow.
patch=Image.new('RGBA',(70,53));patch.alpha_composite(plate,(2,3));patch=patch.transform((70,53),Image.Transform.AFFINE,(1,0,0,.045,1,-1),Image.Resampling.BICUBIC)
shadow=Image.new('RGBA',im.size);shadow.paste((12,14,8,140),(1338,704,1404,752));shadow=shadow.filter(ImageFilter.GaussianBlur(1.1))
# Bound shadow support so preservation remains exact elsewhere.
alpha=shadow.getchannel('A');support=Image.new('L',im.size);ImageDraw.Draw(support).rectangle((1334,699,1408,757),fill=255);shadow.putalpha(ImageChops.multiply(alpha,support))
im=Image.alpha_composite(im.convert('RGBA'),shadow);im.alpha_composite(patch,(1336,700));im=im.convert('RGB')
im.save(sys.argv[2],lossless=True,method=6)
# Reject collateral edits, and confirm the rejected stone is exactly the approved original.
diff=ImageChops.difference(before,im);clean=diff.copy();d=ImageDraw.Draw(clean)
for box in [(320,470,435,559),(1334,699,1409,758)]:d.rectangle(box,fill=(0,0,0))
assert clean.getbbox() is None
assert ImageChops.difference(before.crop((1124,655,1195,677)),im.crop((1124,655,1195,677))).getbbox() is None
print(json.dumps({'source':'386cdbf pre-inscription approved scene','support':[[320,470,435,559],[1334,699,1409,758]],'outside_support_exact':True,'rejected_stone_restored_exact':True,'size':im.size}))
