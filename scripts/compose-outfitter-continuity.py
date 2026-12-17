"""One stocked cabinet, registered through the entire cornice; close is an exact room camera crop."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from pathlib import Path
import json, textwrap
root=Path('public/scenes/outfitter'); out=Path('outputs/outfitter-bible-plans-20261217');out.mkdir(parents=True,exist_ok=True)
master=Image.open(root/'shelves-four-collections.webp').convert('RGB')
d=ImageDraw.Draw(master)
font='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
f=lambda n:ImageFont.truetype(font,n)
# The visual Ephesians card is removed only from the cabinet artwork.
# Original blank stationery remains; the separate 47-card NIV application is untouched.
card=None
# Existing authored objects become part of this single master rather than close-only overlays.
for x,year in [(515,'2023'),(551,'2025')]:
 t=Image.new('RGBA',(55,16)); ImageDraw.Draw(t).text((0,0),year,font=f(11),fill='#e8d9ba');t=t.rotate(-90,expand=True);master.paste(t,(x,188),t)
# High-contrast authored Bible Plan lettering on the original cream booklet.
cover_text=Image.new('RGBA',(70,120))
cd=ImageDraw.Draw(cover_text)
for text,y,size in [('DYDD',42,14),('Bible',63,14),('Plan',84,14)]:
 cd.text((35,y),text,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size),fill='#302719',anchor='mm')
# Match the slight clockwise inclination of the illustrated cover.
cover_text=cover_text.rotate(-3,Image.Resampling.BICUBIC,expand=False)
master.paste(cover_text,(587,193),cover_text)
for name,box in [('dydd-book.webp',(766,172,835,314)),('dydd-workbook.webp',(833,188,893,318))]:
 cover=Image.open(root/name).convert('RGB').resize((box[2]-box[0],box[3]-box[1]),Image.Resampling.LANCZOS);master.paste(cover,box[:2])
# Each word is centered on its own cream tab sticker, alongside its colored section.
# The source labels rise four degrees toward the right; do not stack text at uniform 11px gaps.
care_centers=[(185,491),(187,510),(189,529),(191,548)]
for word,(cx,cy) in zip(['Connect','Act','Reflect','Explore'],care_centers):
 label=Image.new('RGBA',(76,20));ld=ImageDraw.Draw(label)
 ld.text((38,10),word,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12),fill='#302719',anchor='mm')
 label=label.rotate(4,Image.Resampling.BICUBIC,expand=False)
 master.paste(label,(cx-38,cy-10),label)
master.save(root/'shelves-continuity.webp',lossless=True,method=6)
# Gaussian elimination: output coordinates to master coordinates, so PIL samples the exact cabinet.
src=[(112,0),(1498,103),(1498,550),(112,583)]
dst=[(147,77),(1020,174),(1020,440),(147,475)]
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
mask=Image.new('L',room.size);md=ImageDraw.Draw(mask);md.polygon([(147,119),(1020,203),(1020,440),(147,475)],fill=255);mask=mask.filter(ImageFilter.GaussianBlur(.7))
# Retain the original continuous cornice through its measured lower edge.
# Cabinet interiors start immediately beneath it: no doubled beam or angled overlap.
# Preserve original wall fixture; the cabinet master contains its own differently framed lamp.
ImageDraw.Draw(mask).rectangle((118,110,194,280),fill=0)
ImageDraw.Draw(mask).polygon([(825,0),(881,0),(884,24),(904,42),(909,120),(898,146),(878,161),(830,161),(806,149),(800,123),(800,42),(822,24)],fill=0)
# Preserve only the true glass silhouette, not the surrounding old satchel/rope.
# The former loose polygon retained a ragged wedge of unrelated background.
ImageDraw.Draw(mask).polygon([(329,378),(369,378),(371,382),(370,390),(369,407),(370,421),(374,436),(382,453),(390,470),(393,484),(392,497),(388,511),(381,525),(373,538),(379,545),(371,560),(391,580),(403,617),(297,621),(291,594),(309,564),(314,537),(318,526),(311,511),(307,498),(307,485),(310,471),(316,454),(323,438),(328,422),(331,408),(331,392),(329,383)],fill=0)
# Rebuild the whole occluded cabinet backdrop from the intact neighboring
# journal, not just the duplicate chimney. Its full top edge and strap now
# continue behind the original lamp; no cropped rope/background mask remains.
backdrop=warp.copy()
book=warp.crop((286,348,329,444))
backdrop.paste(book,(356,348))
# Continue the pencil/shelf timber beneath the reconstructed journal as well.
backdrop.paste(warp.crop((279,444,335,490)),(356,444))
repair=Image.new('L',room.size)
ImageDraw.Draw(repair).polygon([(357,350),(396,350),(398,374),(398,426),(410,463),(405,484),(380,486),(357,443)],fill=255)
warp=Image.composite(backdrop,warp,repair.filter(ImageFilter.GaussianBlur(.6)))
arrival=Image.composite(warp,room,mask);arrival.save(root/'room-continuity.webp',lossless=True,method=6)
master.resize((1200,675)).save(out/'master-review.jpg',quality=94);arrival.resize((1200,675)).save(out/'arrival-review.jpg',quality=94)
# Exact preservation outside the localized cabinet support.
diff=ImageChops.difference(arrival,room);outside=Image.new('RGB',room.size);outside.paste(diff,mask=mask.point(lambda n:255 if n==0 else 0));assert outside.getbbox() is None
(out/'composition-proof.json').write_text(json.dumps({'status':'PASS','master':'shelves-continuity.webp','arrival':'room-continuity.webp','sourceSize':master.size,'sourceCabinet':src,'arrivalCabinet':dst,'perspectiveCoefficients':coeff,'outsideCabinetChangedPixels':0,'cardBounds':card,'originalAssetsUnchanged':True,'method':'Deterministic perspective resampling of identical stocked master; no separate image generation.'},indent=2))
# The approved portrait room gets the exact same master cabinet, including all SIX columns.
phone=Image.open(root/'room-immersive-phone.webp').convert('RGB')
pdst=[(86,475),(637,519),(637,731),(86,746)]
a=[]
for (x,y),(u,v) in zip(pdst,src):a.extend([[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]])
for k in range(8):
 p=max(range(k,8),key=lambda r:abs(a[r][k]));a[k],a[p]=a[p],a[k];q=a[k][k];a[k]=[v/q for v in a[k]]
 for r in range(8):
  if r!=k:
   q=a[r][k];a[r]=[v-q*w for v,w in zip(a[r],a[k])]
pc=[a[k][-1] for k in range(8)];pw=master.transform(phone.size,Image.Transform.PERSPECTIVE,pc,Image.Resampling.BICUBIC)
pm=Image.new('L',phone.size);ImageDraw.Draw(pm).polygon([(86,488),(637,538),(637,731),(86,746)],fill=255);pm=pm.filter(ImageFilter.GaussianBlur(.7))
# Preserve the portrait room's original wall and hanging fixtures in front of the cornice.
ImageDraw.Draw(pm).rectangle((48,465,118,625),fill=0)
ImageDraw.Draw(pm).polygon([(517,360),(540,360),(542,382),(560,398),(567,471),(560,501),(542,515),(511,515),(489,504),(483,475),(483,401),(504,381)],fill=0)
# Portrait foreground lamp is in front of the cabinet too.
ImageDraw.Draw(pm).polygon([(197,719),(225,719),(227,747),(237,774),(238,801),(227,830),(192,830),(183,798),(190,766),(197,747)],fill=0)
phone=Image.composite(pw,phone,pm);phone.save(root/'room-continuity-phone.webp',lossless=True,method=6);phone.resize((800,1200)).save(out/'phone-review.jpg',quality=94)
original_phone=Image.open(root/'room-immersive-phone.webp').convert('RGB')
pdiff=ImageChops.difference(phone,original_phone);poutside=Image.new('RGB',phone.size);poutside.paste(pdiff,mask=pm.point(lambda n:255 if n==0 else 0));assert poutside.getbbox() is None
proof=json.loads((out/'composition-proof.json').read_text());proof.update({'portraitSize':phone.size,'portraitCabinet':pdst,'portraitPerspectiveCoefficients':pc,'portraitOutsideCabinetChangedPixels':0,'sameMasterForAllViews':True,'cubbies':12,'arrivalPlaquesBakedIntoArtwork':False,'foregroundVerseCardRemoved':True,'careStickerCenters':care_centers,'biblePlanCoverText':'DYDD Bible Plan','careTypeSize':12,'originalCornicePreserved':True})
(out/'composition-proof.json').write_text(json.dumps(proof,indent=2))

# Close inspection is an exact camera crop of the wide room. The earlier independent
# close illustration cropped its pendant and used a different cornice perspective.
# One camera now owns ceiling, cornice, fixtures, timber, contents and foreground.
close_camera=(65,0,1153,612)
close=arrival.crop(close_camera).resize(master.size,Image.Resampling.LANCZOS)
close.save(root/'shelves-continuity.webp',lossless=True,method=6)
close.resize((1200,675)).save(out/'close-camera-review.jpg',quality=94)
proof=json.loads((out/'composition-proof.json').read_text())
proof.update({'master':'in-memory authored shelves-four-collections.webp cabinet','closeAsset':'shelves-continuity.webp','closeCameraCrop':close_camera,'closeDerivedFromArrival':True,'cabinetTopDestinationCorrected':dst,'completePendantInClose':True})
(out/'composition-proof.json').write_text(json.dumps(proof,indent=2))
