"""Encode approved Dec8 originals without repainting, enlarging, or changing classroom."""
from pathlib import Path
from PIL import Image
import hashlib,json
source=Path('/home/openclaw/.openclaw/workspace/outputs/fruitful-life-360-mockups-2026-12-08')
out=Path('public/brand/fruitful-life-360');out.mkdir(parents=True,exist_ok=True)
items={'trail-map':'01-topographic-module-map.jpg','scene-2':'module-2-field-kit.png','scene-3':'module-3-fruit-grove.png','scene-4':'module-4-practice-shelf.png','scene-5':'module-5-ranger-porch.png'}
manifest=[]
for stem,name in items.items():
 p=source/name; im=Image.open(p).convert('RGB'); dest=out/(stem+'.webp');im.save(dest,quality=94,method=6)
 manifest.append({'source':name,'sourceSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'output':str(dest),'dimensions':list(im.size),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
Path('docs/fruitful-life-360-art-provenance-2026-12-08.json').write_text(json.dumps(manifest,indent=2)+'\n')
