"""Same-master chapel glass compositor. Original chapel/cross is never overwritten.
Generated artwork, not photographs. Apertures traced in original image pixels.
Run from repo root: python3 scripts/render-chapel-windows.py
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageChops
import json,hashlib
R=Path(__file__).resolve().parents[1];A=R/'public/brand/chapel';S=A/'source';O=R/'outputs/chapel-six-windows-20261217';O.mkdir(parents=True,exist_ok=True)
original=Image.open(A/'chapel-scene.png').convert('RGB')
arts={k:Image.open(S/'masters'/f'{k}.png').convert('RGB') for k in ['created','lost','found','doubts','peace','workmanship']}
# Windows are ordered entrance -> cross on each side. The opposite wall is
# naturally reversed in the face-on view. No second art layer is retained.
openings={
 'created':[(72,560),(72,284),(75,265),(81,246),(90,231),(104,216),(116,228),(128,247),(136,267),(141,286),(140,558)],
 'lost':[(174,548),(174,313),(177,294),(184,275),(192,260),(199,249),(210,264),(220,287),(227,309),(229,546)],
 'found':[(294,543),(294,362),(297,345),(303,329),(310,315),(318,329),(325,348),(329,369),(329,539)],
 'doubts':[(1530,558),(1530,291),(1535,268),(1544,247),(1558,228),(1572,215),(1584,226),(1594,241),(1603,260),(1607,282),(1607,558)],
 'peace':[(1448,546),(1448,318),(1453,296),(1462,275),(1471,259),(1479,249),(1489,267),(1498,288),(1505,311),(1505,548)],
 'workmanship':[(1339,539),(1339,369),(1343,349),(1348,332),(1357,315),(1364,329),(1372,346),(1376,363),(1376,542)],
}
# Actual opaque lanterns and foreground leaves only, never old-glass margins.
occlusions={
 'created':[
 [(72,317),(77,320),(81,324),(83,330),(80,333),(77,333),(78,356),(81,360),(81,365),(86,367),(91,372),(90,377),(82,377),(77,373),(72,373)],
 [(72,487),(85,486),(98,487),(102,489),(92,490),(83,494),(72,502)],
 [(72,531),(82,530),(92,532),(105,537),(116,541),(124,546),(118,546),(106,542),(93,540),(80,540),(72,543)],
 [(72,556),(81,554),(90,554),(102,556),(115,559),(127,564),(72,564)]],
 'lost':[
 [(183,257),(191,251),(199,249),(205,253),(207,260),(201,263),(195,260),(190,265),(183,261)],
 [(196,267),(203,265),(209,269),(213,276),(211,283),(206,280),(202,273)],
 [(214,288),(219,283),(222,286),(222,292),(218,295),(214,294)]],
 'found':[
 [(293,359),(300,354),(305,356),(308,363),(307,369),(311,375),(312,382),(311,429),(307,435),(294,436)],
 [(294,351),(298,347),(304,346),(309,350),(309,355),(306,356),(305,352),(301,351),(297,354)]],
 'workmanship':[
 [(1369,358),(1376,354),(1383,357),(1387,366),(1385,372),(1392,381),(1393,428),(1387,435),(1363,434),(1359,429),(1358,383),(1362,375),(1365,371),(1364,364)],
 [(1361,348),(1368,345),(1374,347),(1376,351),(1373,355),(1370,352),(1366,351),(1363,355)]],
 'peace':[
 [(1460,252),(1465,247),(1475,249),(1482,254),(1483,263),(1475,267),(1472,260),(1467,259),(1465,265),(1459,263)],
 [(1463,271),(1471,268),(1475,274),(1475,282),(1470,289),(1466,284)],
 [(1487,285),(1492,281),(1497,284),(1498,292),(1494,298),(1490,295)]],
 'doubts':[
 [(1592,329),(1600,322),(1607,319),(1607,372),(1598,377),(1588,377),(1585,372),(1592,366),(1597,364),(1597,357),(1599,350),(1597,336)],
 [(1578,489),(1585,485),(1595,485),(1607,490),(1607,504),(1599,497),(1588,492)],
 [(1549,546),(1559,538),(1571,532),(1584,529),(1597,529),(1607,533),(1607,543),(1596,539),(1582,538),(1567,541),(1557,545)],
 [(1552,558),(1563,554),(1578,552),(1594,553),(1607,559),(1607,566),(1552,566)]]}
room=original.copy();combined=Image.new('L',original.size);masks={}
for key,poly in openings.items():
 mask=Image.new('L',original.size);d=ImageDraw.Draw(mask);d.polygon(poly,fill=255)
 for occlusion in occlusions.get(key,[]):d.polygon(occlusion,fill=0)
 bounds=Image.new('L',original.size);ImageDraw.Draw(bounds).polygon(poly,fill=255);x0,y0,x1,y1=bounds.getbbox()
 texture=arts[key].resize((x1-x0,y1-y0),Image.Resampling.LANCZOS)
 layer=room.copy();layer.paste(texture,(x0,y0));room=Image.composite(layer,room,mask)
 combined=ImageChops.lighter(combined,mask);masks[key]=mask;mask.save(O/f'mask-{key}.png')
 # Native image aperture review, enlarged 4x. No new artwork is made for details.
 room.crop((x0-4,y0-4,x1+4,y1+4)).resize(((x1-x0+8)*4,(y1-y0+8)*4)).save(O/f'fit-{key}.png')
# A pottery bowl with folded papers sits directly on the original front-right log.
# It fully occludes the little book; no new furniture/cross/architecture is painted.
bowl=Image.open(S/'prayer-bowl.png').convert('RGBA');bowl=bowl.crop(bowl.getbbox());bowl=bowl.resize((132,round(132*bowl.height/bowl.width)),Image.Resampling.LANCZOS)
bpos=(1248,677);rgba=room.convert('RGBA');rgba.alpha_composite(bowl,bpos);room=rgba.convert('RGB')
bm=Image.new('L',original.size);bm.paste(bowl.getchannel('A'),bpos);support=ImageChops.lighter(combined,bm.point(lambda p:255 if p else 0))
room.save(O/'chapel-complete.png');room.save(A/'chapel-complete.webp',quality=96,method=6)
room.save(O/'chapel-complete.jpg',quality=96,subsampling=0)
base=Image.open(S/'wall-architecture.png').convert('RGB')
profile=[(236,733),(236,366),(240,336),(251,309),(267,282),(289,255),(312,236),(332,227),(351,238),(375,257),(396,283),(411,310),(423,337),(427,365),(427,733)]
for side,keys in [('left',['created','lost','found']),('right',['workmanship','peace','doubts'])]:
 wall=base.copy();wm=Image.new('L',base.size)
 for offset,key in zip([0,436,874],keys):
  mask=Image.new('L',base.size);ImageDraw.Draw(mask).polygon([(x+offset,y) for x,y in profile],fill=255)
  x0,y0,x1,y1=mask.getbbox();layer=wall.copy();layer.paste(arts[key].resize((x1-x0,y1-y0),Image.Resampling.LANCZOS),(x0,y0));wall=Image.composite(layer,wall,mask);wm=ImageChops.lighter(wm,mask)
 wall.save(A/f'{side}-windows.webp',quality=96,method=6);wall.save(O/f'{side}-windows.png');wall.save(O/f'{side}-windows.jpg',quality=96,subsampling=0)
 outside=ImageChops.multiply(ImageChops.difference(wall,base).convert('L'),ImageChops.invert(wm));assert outside.getbbox() is None
outside=ImageChops.multiply(ImageChops.difference(room,original).convert('L'),ImageChops.invert(support));assert outside.getbbox() is None
# The original cross, architecture and original scene master remain untouched.
qa={'sameMasterInRoomAndFrontalWalls':True,'roomSize':room.size,'wallSize':base.size,'outsideAuthorizedGlassAndBowlChangedPixels':0,'originalSHA256':hashlib.sha256((A/'chapel-scene.png').read_bytes()).hexdigest(),'artwork':'generated leaded-glass illustrations, source-preserving room composite; generated approved frontal architecture interpretation','ordering':{'leftEntranceToCross':['Created','Lost','Found'],'rightEntranceToCross':['Doubts','Peace','Workmanship'],'rightFaceOn':['Workmanship','Peace','Doubts']},'openings':openings,'masters':{k:{'size':v.size,'sha256':hashlib.sha256((S/'masters'/f'{k}.png').read_bytes()).hexdigest()} for k,v in arts.items()},'assets':{n:hashlib.sha256((A/n).read_bytes()).hexdigest() for n in ['chapel-complete.webp','left-windows.webp','right-windows.webp']}}
(O/'art-preservation.json').write_text(json.dumps(qa,indent=2));print(json.dumps(qa,indent=2))
