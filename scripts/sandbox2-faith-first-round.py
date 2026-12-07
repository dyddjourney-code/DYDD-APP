"""Deterministic local compositing: generated material edits, exact original outside supports.
Run from repository root. Baseline assets read from b87df9aa via git, never from a previous render.
"""
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import subprocess,io,json,hashlib
OUT=Path('outputs/faith-first-round');OUT.mkdir(parents=True,exist_ok=True)
SOURCES=Path('content/artwork/faith-first-round')
items=[
 ('camp','public/brand/sandbox2-jungle.webp',(290,430,465,650),[(192,554),(215,550),(458,544),(469,552),(473,569),(471,687),(458,696),(213,714),(197,703)],4,0),
 ('desk','public/brand/environments/ranger-desk-counter.webp',(510,725,850,910),[(145,145),(1235,145),(1235,610),(145,610)],4,1.6),
 ('fireside','public/brand/fireside/clearing.webp',(380,150,590,480),[(205,570),(455,541),(537,578),(519,727),(458,790),(208,787),(155,718)],4,10),
]
receipts=[]
for name,path,box,poly,scale,blur in items:
 raw=subprocess.check_output(['git','show','b87df9aa:'+path]);base=Image.open(io.BytesIO(raw)).convert('RGB');before=base.copy()
 w,h=box[2]-box[0],box[3]-box[1]
 gen=Image.open(SOURCES/(name+'-generated.png')).convert('RGB').resize((w*scale,h*scale),Image.Resampling.LANCZOS)
 # Tree polygon is specified in the displayed 764x1200 generated preview.
 if name=='fireside':poly=[(round(x*w*scale/764),round(y*h*scale/1200)) for x,y in poly]
 mask=Image.new('L',gen.size);ImageDraw.Draw(mask).polygon(poly,fill=255)
 if blur:mask=mask.filter(ImageFilter.GaussianBlur(blur))
 patch=gen.resize((w,h),Image.Resampling.LANCZOS);mask=mask.resize((w,h),Image.Resampling.LANCZOS)
 if name=='camp':ImageDraw.Draw(mask).rectangle((0,0,w,137),fill=0)
 base.paste(patch,box[:2],mask);base.save(path,lossless=True,method=6)
 delta=ImageChops.difference(before,base);allowed=Image.new('L',base.size);allowed.paste(mask,box[:2]);outside=ImageChops.multiply(delta.convert('RGB'),ImageChops.invert(allowed.point(lambda v:255 if v else 0)).convert('RGB'))
 assert outside.getbbox() is None
 # Approved purpose boards and EST plaque must remain precisely original.
 if name=='camp':
  for b in [(310,460,452,566),(1350,605,1400,650)]:assert ImageChops.difference(before.crop(b),base.crop(b)).getbbox() is None
 base.resize((1200,675),Image.Resampling.LANCZOS).save(OUT/(name+'-after.jpg'),quality=94)
 base.crop(box).resize((w*4,h*4),Image.Resampling.LANCZOS).save(OUT/(name+'-detail.jpg'),quality=96)
 receipts.append(dict(name=name,path=path,baseline='b87df9aa',dimensions=base.size,deltaBounds=delta.getbbox(),outsideMaskPixelsExact=True,sha256=hashlib.sha256(Path(path).read_bytes()).hexdigest(),sourceSize=Image.open(SOURCES/(name+'-generated.png')).size))
(OUT/'preservation.json').write_text(json.dumps(receipts,indent=2));print(json.dumps(receipts,indent=2))
