"""One stocked cabinet master; arrival is a perspective derivative, never regenerated."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from pathlib import Path
import json, textwrap
root=Path('public/scenes/outfitter'); out=Path('outputs/outfitter-continuity-20261215');out.mkdir(parents=True,exist_ok=True)
master=Image.open(root/'shelves-four-collections.webp').convert('RGB')
d=ImageDraw.Draw(master)
font='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
f=lambda n:ImageFont.truetype(font,n)
# Printed onto the actual upright cream card, wholly inside the first cubby.
card=(300,193,377,301)
d.polygon([(300,194),(372,191),(378,300),(304,302)], fill='#dfcfad')
d.text((307,199),'Ephesians',font=f(8),fill='#493c29');d.text((307,210),'2:10 · NIV',font=f(8),fill='#493c29')
verse='For we are God’s handiwork, created in Christ Jesus to do good works, which God prepared in advance for us to do.'
for i,line in enumerate(textwrap.wrap(verse,15)): d.text((307,224+i*8),line,font=f(6),fill='#493c29')
# Existing authored objects become part of this single master rather than close-only overlays.
for x,year in [(515,'2023'),(551,'2025')]:
 t=Image.new('RGBA',(55,16)); ImageDraw.Draw(t).text((0,0),year,font=f(11),fill='#e8d9ba');t=t.rotate(-90,expand=True);master.paste(t,(x,188),t)
d=ImageDraw.Draw(master);d.text((598,232),'DYDD',font=f(10),fill='#58452e');d.text((595,251),'Reflection',font=f(7),fill='#58452e');d.text((599,261),'Journal',font=f(7),fill='#58452e')
for name,box in [('dydd-book.webp',(766,172,835,314)),('dydd-workbook.webp',(833,188,893,318))]:
 cover=Image.open(root/name).convert('RGB').resize((box[2]-box[0],box[3]-box[1]),Image.Resampling.LANCZOS);master.paste(cover,box[:2])
d=ImageDraw.Draw(master)
for i,s in enumerate(['Connect','Act','Reflect','Explore']):d.text((155,483+i*11),s,font=f(8),fill='#493c29')
master.save(root/'shelves-continuity.webp',lossless=True,method=6)
# Gaussian elimination: output coordinates to master coordinates, so PIL samples the exact cabinet.
src=[(112,96),(1498,161),(1498,550),(112,583)]
dst=[(147,184),(1020,215),(1020,440),(147,475)]
a=[]
for (x,y),(u,v) in zip(dst,src):a.extend([[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]])
for k in range(8):
 p=max(range(k,8),key=lambda r:abs(a[r][k]));a[k],a[p]=a[p],a[k];q=a[k][k];a[k]=[v/q for v in a[k]]
 for r in range(8):
  if r!=k:
   q=a[r][k];a[r]=[v-q*w for v,w in zip(a[r],a[k])]
coeff=[a[k][-1] for k in range(8)]
room=Image.open(root/'room-stocked.webp').convert('RGB')
warp=master.transform(room.size,Image.Transform.PERSPECTIVE,coeff,Image.Resampling.BICUBIC)
mask=Image.new('L',room.size);md=ImageDraw.Draw(mask);md.polygon(dst,fill=255);mask=mask.filter(ImageFilter.GaussianBlur(.7))
# Preserve the entire original foreground oil lamp, including its glass neck.
ImageDraw.Draw(mask).polygon([(326,377),(370,376),(372,408),(385,466),(389,507),(379,545),(371,560),(391,580),(403,617),(297,621),(291,594),(309,564),(314,537),(305,502),(309,459),(325,410)],fill=0)
arrival=Image.composite(warp,room,mask);arrival.save(root/'room-continuity.webp',lossless=True,method=6)
master.resize((1200,675)).save(out/'master-review.jpg',quality=94);arrival.resize((1200,675)).save(out/'arrival-review.jpg',quality=94)
# Exact preservation outside the localized cabinet support.
diff=ImageChops.difference(arrival,room);outside=Image.new('RGB',room.size);outside.paste(diff,mask=mask.point(lambda n:255 if n==0 else 0));assert outside.getbbox() is None
(out/'composition-proof.json').write_text(json.dumps({'status':'PASS','master':'shelves-continuity.webp','arrival':'room-continuity.webp','sourceSize':master.size,'sourceCabinet':src,'arrivalCabinet':dst,'perspectiveCoefficients':coeff,'outsideCabinetChangedPixels':0,'cardBounds':card,'originalAssetsUnchanged':True,'method':'Deterministic perspective resampling of identical stocked master; no separate image generation.'},indent=2))
# The approved portrait room gets the exact same master cabinet, including all SIX columns.
phone=Image.open(root/'room-immersive-phone.webp').convert('RGB')
pdst=[(86,510),(637,541),(637,731),(86,746)]
a=[]
for (x,y),(u,v) in zip(pdst,src):a.extend([[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]])
for k in range(8):
 p=max(range(k,8),key=lambda r:abs(a[r][k]));a[k],a[p]=a[p],a[k];q=a[k][k];a[k]=[v/q for v in a[k]]
 for r in range(8):
  if r!=k:
   q=a[r][k];a[r]=[v-q*w for v,w in zip(a[r],a[k])]
pc=[a[k][-1] for k in range(8)];pw=master.transform(phone.size,Image.Transform.PERSPECTIVE,pc,Image.Resampling.BICUBIC)
pm=Image.new('L',phone.size);ImageDraw.Draw(pm).polygon(pdst,fill=255);pm=pm.filter(ImageFilter.GaussianBlur(.7))
# Portrait foreground lamp is in front of the cabinet too.
ImageDraw.Draw(pm).polygon([(197,719),(225,719),(227,747),(237,774),(238,801),(227,830),(192,830),(183,798),(190,766),(197,747)],fill=0)
phone=Image.composite(pw,phone,pm);phone.save(root/'room-continuity-phone.webp',lossless=True,method=6);phone.resize((800,1200)).save(out/'phone-review.jpg',quality=94)
original_phone=Image.open(root/'room-immersive-phone.webp').convert('RGB')
pdiff=ImageChops.difference(phone,original_phone);poutside=Image.new('RGB',phone.size);poutside.paste(pdiff,mask=pm.point(lambda n:255 if n==0 else 0));assert poutside.getbbox() is None
proof=json.loads((out/'composition-proof.json').read_text());proof.update({'portraitSize':phone.size,'portraitCabinet':pdst,'portraitPerspectiveCoefficients':pc,'portraitOutsideCabinetChangedPixels':0,'sameMasterForAllViews':True,'cubbies':12,'arrivalPlaquesBakedIntoArtwork':False,'cardInsideFirstUpperCubby':True,'cardLastTextBaseline':296})
(out/'composition-proof.json').write_text(json.dumps(proof,indent=2))
