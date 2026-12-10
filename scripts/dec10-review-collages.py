"""Collate actual browser screenshots, retaining original scene framing.
No mock scenes. Detail panels are explicitly labeled crops of actual screenshots.
"""
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
root=Path('/home/openclaw/.openclaw/workspace/outputs/sandbox2-dec10-final')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def panel(file,label,w=760,h=510):
 im=Image.open(file).convert('RGB'); im.thumbnail((w,h-42)); out=Image.new('RGB',(w,h),'#f3efdf');out.paste(im,((w-im.width)//2,42+(h-42-im.height)//2));ImageDraw.Draw(out).text((14,12),label,fill='#263e30',font=font);return out
def grid(name,rows):
 canvas=Image.new('RGB',(1520,510*len(rows)),'#f3efdf')
 for y,row in enumerate(rows):
  for x,(file,label) in enumerate(row):canvas.paste(panel(file,label),(760*x,510*y))
 canvas.save(root/name,quality=92)
def after(name):return root/'hosted'/name
def before(name):
 p=root/'before'/name
 return p if p.exists() else root/'before-more'/name
if (root/'hosted').exists():
 grid('actual-hosted-books-before-after.jpg',[
  [(before('1366-fruit-book-scene.jpg'),'Before · Fruitful grove'),(after('1366-fruit-book-scene.jpg'),'After · full projected page surfaces')],
  [(before('1366-fruit-next-scene.jpg'),'Before · porch blank page / drawn steam'),(after('1366-fruit-next-steam-a.jpg') if after('1366-fruit-next-steam-a.jpg').exists() else after('1366-fruit-next-scene.jpg'),'After · both pages / existing soft vapour')],
  [(before('1366-gifts-jungle-scene.jpg'),'Before · Gifts upright micro-columns'),(after('1366-gifts-jungle-panned.jpg') if after('1366-gifts-jungle-panned.jpg').exists() else after('1366-gifts-jungle-scene.jpg'),'After · source-traced page perspective')]])
 grid('actual-hosted-hut-books-before-after.jpg',[
  [(before('1366-id-report-scene.jpg'),'Before · DesignID paper overlay'),(after('1366-id-report-scene.jpg'),'After · actual hut book / full name')],
  [(before('1366-gifts-study-scene.jpg'),'Before · invented bench cover'),(after('1366-gifts-study-scene.jpg'),'After · exact hut book on bench')],
  [(root/'before-report'/'1366-fruit-report-scene.jpg' if (root/'before-report'/'1366-fruit-report-scene.jpg').exists() else root.parent/'sandbox2-course-cleanup-20261210'/'hosted'/'1366-fruit-report-scene.jpg','Before · Fruitful report book'),(after('1366-fruit-report-scene.jpg'),'After · actual hut book / course / full name')]])
 grid('actual-hosted-designid-before-after.jpg',[
  [(before('1366-id-profile-reader-entry.jpg'),'Before · small right-side reader'),(after('1366-id-profile-reader-entry.jpg'),'After · centered standard reader / blur')],
  [(root.parent/'sandbox2-course-cleanup-20261210'/'hosted'/'1366-id-report-map.jpg','Before · green scrolling side panel'),(after('1366-id-profile-map.jpg'),'After · horizontal banner / standard colors')],
  [(after('1366-id-profile-outline.jpg'),'After · matching Course Outline'),(after('390-id-profile-reader-entry.jpg'),'After · phone reader')]])
