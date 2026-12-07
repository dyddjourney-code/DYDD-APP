"""Source-faithful localized refinement; exact first-round pixels outside approved material supports."""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import subprocess,io,json,hashlib
OUT=Path('outputs/faith-refinements-2026-12-07');OUT.mkdir(parents=True,exist_ok=True)
SRC=Path('content/artwork/faith-refinements')
items=[
('desk','public/brand/environments/ranger-desk-counter.webp',(110,700,1630,920),[[(155,762),(433,760),(433,877),(155,878)],[(548,762),(817,762),(817,876),(548,877)],[(919,761),(1178,762),(1178,876),(919,877)],[(1295,762),(1566,763),(1566,875),(1295,877)]]),
('camp','public/brand/sandbox2-jungle.webp',(290,430,465,650),[[(337,570),(406,568),(409,607),(340,609)]]),
('fireside','public/brand/fireside/clearing.webp',(380,150,590,480),[[(421,298),(505,291),(532,310),(526,364),(508,377),(423,374),(415,350)]])]
receipts=[]
for name,path,box,polys in items:
 raw=subprocess.check_output(['git','show','3a51c879:'+path]);base=Image.open(io.BytesIO(raw)).convert('RGB');before=base.copy();w,h=box[2]-box[0],box[3]-box[1]
 gen=Image.open(SRC/(name+'-generated.png')).convert('RGB').resize((w*4,h*4),Image.Resampling.LANCZOS)
 if name=='desk':
  source=Image.open(SRC/(name+'-generated.png')).convert('RGB')
  crops=[(65,85,462,309),(622,85,1005,309),(1145,85,1532,309),(1691,85,2084,309)]
  for poly,crop in zip(polys,crops):
   x0,y0=poly[0];x1,y1=poly[2]
   tile=source.crop(crop).resize(((x1-x0)*4,(y1-y0)*4),Image.Resampling.LANCZOS)
   # Lift the reference band within the SAME timber inset so portrait framing
   # does not cut its letters; botanical upper relief and full original frame stay.
   band=tile.crop((0,round(tile.height*.77),tile.width,tile.height))
   top=tile.crop((0,0,tile.width,round(tile.height*.77))).resize((tile.width,round(tile.height*.64)),Image.Resampling.LANCZOS)
   tile.paste(top,(0,0));tile.paste(band,(0,round(tile.height*.64)))
   bottom=band.crop((0,band.height-9,band.width,band.height)).resize((tile.width,tile.height-round(tile.height*.64)-band.height),Image.Resampling.LANCZOS)
   tile.paste(bottom,(0,round(tile.height*.64)+band.height))
   gen.paste(tile,((x0-box[0])*4,(y0-box[1])*4))
 mask=Image.new('L',gen.size);d=ImageDraw.Draw(mask)
 for poly in polys:d.polygon([((x-box[0])*4,(y-box[1])*4) for x,y in poly],fill=255)
 mask=mask.filter(ImageFilter.GaussianBlur(2 if name=='desk' else 3))
 patch=gen.resize((w,h),Image.Resampling.LANCZOS);mask=mask.resize((w,h),Image.Resampling.LANCZOS)
 base.paste(patch,box[:2],mask);base.save(path,lossless=True,method=6)
 delta=ImageChops.difference(before,base);allowed=Image.new('L',base.size);allowed.paste(mask,box[:2]);outside=ImageChops.multiply(delta,ImageChops.invert(allowed.point(lambda v:255 if v else 0)).convert('RGB'));assert outside.getbbox() is None
 if name=='camp':
  for b in [(310,460,452,566),(1350,605,1400,650)]:assert ImageChops.difference(before.crop(b),base.crop(b)).getbbox() is None
 base.crop(box).resize((w*3,h*3),Image.Resampling.LANCZOS).save(OUT/(name+'-detail.jpg'),quality=96)
 base.resize((1200,675),Image.Resampling.LANCZOS).save(OUT/(name+'-after.jpg'),quality=94)
 receipts.append(dict(name=name,path=path,deltaBounds=delta.getbbox(),outsideMaskPixelsExact=True,sha256=hashlib.sha256(Path(path).read_bytes()).hexdigest(),sourceSize=Image.open(SRC/(name+'-generated.png')).size))
(OUT/'preservation.json').write_text(json.dumps(receipts,indent=2));print(json.dumps(receipts,indent=2))
