"""Deterministic local paint/bronze edit. Input MUST be approved pre-stone 386cdbf scene."""
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
import random,sys,json,math
im=Image.open(sys.argv[1]).convert('RGB'); before=im.copy(); gray=im.convert('L'); mask=Image.new('L',im.size);d=ImageDraw.Draw(mask)
d.polygon([(344,474),(432,484),(432,499),(344,489)],fill=255)
d.polygon([(322,541),(421,530),(421,542),(322,554)],fill=255)
rng=random.Random(2024);px=im.load()
# Hard-edged pigment confined to the actual dark incised cores. No dilation,
# blur, spray/noise alpha or bright threshold skirt. Remove isolated grain specks.
cores=set((x,y) for y in range(470,559) for x in range(320,435)
          if mask.getpixel((x,y)) and gray.getpixel((x,y)) < 55)
keep=set()
while cores:
 seed=cores.pop(); component={seed}; todo=[seed]
 while todo:
  x,y=todo.pop()
  for n in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
   if n in cores: cores.remove(n);component.add(n);todo.append(n)
 if len(component)>=7:keep.update(component)
for x,y in keep:
 # Uniform carefully filled muted ivory; original pixel relief subtly retained.
 v=gray.getpixel((x,y));a=min(1,(55-v)/10);px[x,y]=tuple(round(c*(1-a)+p*a) for c,p in zip(px[x,y],(194,191,175)))
# Small two-line bronze plate bolted to the broad front face of the nearest right bridge post,
# above its rope knot. Supersampled material, scratches, edge patina, relief and slotted screws.
S=6;W,H=64,46; plate=Image.new('RGBA',(W*S,H*S)); q=ImageDraw.Draw(plate)
q.rounded_rectangle((1*S,1*S,63*S,45*S),radius=3*S,fill=(39,35,23),outline=(64,54,34),width=S)
q.rounded_rectangle((2*S,2*S,62*S,44*S),radius=2*S,fill=(106,83,48),outline=(158,133,86),width=S)
for y in range(3*S,44*S):
 for x in range(3*S,62*S):
  edge=min(x/S-2,62-x/S,y/S-2,44-y/S); n=rng.gauss(0,5); pat=max(0,1-edge/8)*(.3+.7*rng.random())
  col=(106+n-30*pat,84+n+4*pat,49+n+12*pat)
  plate.putpixel((x,y),tuple(int(max(0,min(255,c))) for c in col)+(255,))
q=ImageDraw.Draw(plate)
for x,y in [(7,7),(57,7),(7,39),(57,39)]:
 q.ellipse(((x-2)*S,(y-2)*S,(x+2)*S,(y+2)*S),fill=(32,31,21))
 q.ellipse(((x-1.6)*S,(y-1.6)*S,(x+1.6)*S,(y+1.6)*S),fill=(143,126,84),outline=(170,151,103),width=2)
 q.line(((x-1)*S,(y-.5)*S,(x+1)*S,(y+.5)*S),fill=(44,43,29),width=3)
for _ in range(110):
 x=rng.randrange(4*S,60*S);y=rng.randrange(4*S,43*S)
 q.line((x,y,x+rng.randrange(1,8),y+1),fill=(81,79,52,170),width=1)
# Readability pass: clean dark-bronze field and simple, broad sans glyphs.
# Crop actual font ink bounds (not line metrics); allocate most of plate to letters.
# Render AFTER patina/scratches, so glyph cores remain perfectly clean. No relief,
# shadow, glow or stroke. Preserve rim, bolts, exact quad and all exterior pixels.
q.rectangle((10*S,5*S,54*S,40*S),fill=(45,34,21,255))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for text,box in [('EST.',(12,6,53,19)),('2024',(10,23,55,39))]:
 f=ImageFont.truetype(font,32*S)
 ink=Image.new('L',(180*S,50*S)); z=ImageDraw.Draw(ink)
 z.text((0,0),text,font=f,fill=255)
 ink=ink.crop(ink.getbbox()).resize(((box[2]-box[0])*S,(box[3]-box[1])*S),Image.Resampling.LANCZOS)
 plate.paste((255,242,198,255),(box[0]*S,box[1]*S),ink)
# Small plaque on the visible FLAT front plane of the SQUARE post ABOVE rope.
# Inset from all four face edges; the subtle quadrilateral follows its right-angle
# perspective. Preserve the old lower mounting area exactly from approved source.
quad=[(1358,612),(1392,614),(1394,645),(1359,641)]
# Solve output->plate projective transform (eight unknowns), at native resolution.
def solve(A,b):
 for i in range(8):
  k=max(range(i,8),key=lambda k:abs(A[k][i]));A[i],A[k]=A[k],A[i];b[i],b[k]=b[k],b[i]
  v=A[i][i];A[i]=[x/v for x in A[i]];b[i]/=v
  for j in range(8):
   if j!=i:
    v=A[j][i];A[j]=[x-v*y for x,y in zip(A[j],A[i])];b[j]-=v*b[i]
 return b
A=[];B=[]
for (x,y),(u,v) in zip(quad,[(0,0),(W*S,0),(W*S,H*S),(0,H*S)]):
 A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);B.extend([u,v])
coef=solve(A,B)
# Supersample destination too: native direct bicubic quantized diagonal glyph edges.
D=4
hi_coef=[coef[0]/D,coef[1]/D,coef[2],coef[3]/D,coef[4]/D,coef[5],coef[6]/D,coef[7]/D]
layer=plate.transform((im.width*D,im.height*D),Image.Transform.PERSPECTIVE,hi_coef,Image.Resampling.BICUBIC).resize(im.size,Image.Resampling.LANCZOS)
# No floating exterior shadow: dark inset edge is part of the physical plate.
im=Image.alpha_composite(im.convert('RGBA'),layer).convert('RGB')
im.save(sys.argv[2],lossless=True,method=6)
# Reject collateral edits, and confirm the rejected stone is exactly the approved original.
diff=ImageChops.difference(before,im);clean=diff.copy();d=ImageDraw.Draw(clean)
for box in [(320,470,435,559),(1354,608,1398,649)]:d.rectangle(box,fill=(0,0,0))
assert clean.getbbox() is None
assert ImageChops.difference(before.crop((1124,655,1195,677)),im.crop((1124,655,1195,677))).getbbox() is None
print(json.dumps({'source':'386cdbf pre-inscription approved scene','support':[[320,470,435,559],[1354,608,1398,649]],'outside_support_exact':True,'rejected_stone_restored_exact':True,'size':im.size}))
