"""Source-only book personalization. Original scenes untouched; RGBA supports stay inside leather.
Authentic icons: existing Field Kit badge-icons, unchanged palette. No generative art.
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]; dest=root/'public/brand/trail-world/classroom-books';dest.mkdir(exist_ok=True)
classes=[('journey','DYDD Journey','dydd'),('designid','DesignID','designid'),('spiritual-gifts','Spiritual Gifts','spiritual-gifts'),('designpd','DesignPD','designpd'),('fruitlife-360','Fruitful Life 360','fruitlife-360')]
proof=[]
for mobile in [False,True]:
 scene=Image.open(root/('public/brand/trail-world/classroom-mobile.webp' if mobile else 'public/brand/trail-world/classroom.webp')).convert('RGB')
 # Existing leather face, inside original gold stitching; all coordinates native-source pixels.
 top,bottom,lefttop,righttop,leftbottom,rightbottom=(1078,1295,331,630,299,695) if mobile else (641,821,687,994,661,1067)
 emblem=(410,1119,559,1201) if mobile else (775,674,929,747)
 clean=scene.copy();x0,y0,x1,y1=emblem
 patch=scene.crop((x0,y0+100,x1,y1+100)) if mobile else scene.crop((x0,y0+77,x1,y1+77))
 mask=Image.new('L',patch.size);md=ImageDraw.Draw(mask);md.rounded_rectangle((2,2,patch.width-3,patch.height-3),radius=18,fill=255);mask=mask.filter(ImageFilter.GaussianBlur(3))
 clean.paste(patch,(x0,y0),mask)
 for key,title,icon in classes:
  face=Image.new('RGBA',(800,500)); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',51 if len(title)>14 else 58)
  text=Image.new('L',face.size);d=ImageDraw.Draw(text);d.text((400,190),title,font=font,anchor='mm',fill=255,stroke_width=0)
  # A shallow dark deboss, a fine warm highlight, and restrained thread grain.
  shadow=Image.new('RGBA',face.size,(26,29,16,0));shadow.putalpha(ImageChops.offset(text,1,3));face.alpha_composite(shadow)
  gold=Image.new('RGBA',face.size,(218,184,112,0));gold.putalpha(text);face.alpha_composite(gold)
  thread=Image.new('L',face.size);td=ImageDraw.Draw(thread)
  for x in range(0,800,3):td.line((x,0,x-80,500),fill=38,width=1)
  stitch=Image.new('RGBA',face.size,(255,225,155,0));stitch.putalpha(ImageChops.multiply(text,thread));face.alpha_composite(stitch)
  logo=Image.open(root/f'public/brand/tools/badge-icons/{icon}-icon.png').convert('RGBA');logo.thumbnail((103,103),Image.Resampling.LANCZOS)
  face.alpha_composite(logo,(752-logo.width,30))
  # Stationary source-matched trapezoid, not a screen-space badge or a moving book.
  warped=Image.new('RGBA',scene.size)
  for y in range(top,bottom+1):
   t=(y-top)/(bottom-top); left=round(lefttop+(leftbottom-lefttop)*t);right=round(righttop+(rightbottom-righttop)*t)
   row=face.crop((0,int(t*499),800,int(t*499)+1)).resize((right-left+1,1),Image.Resampling.LANCZOS);warped.alpha_composite(row,(left,y))
  result=clean.convert('RGBA');result.alpha_composite(warped)
  # Include only removal support plus actual glyph/icon ink, never the surrounding room.
  alpha=Image.new('L',scene.size);alpha.paste(mask,(x0,y0));alpha=ImageChops.lighter(alpha,warped.getchannel('A'))
  overlay=result.copy();overlay.putalpha(alpha)
  ink=overlay.crop(alpha.getbbox());overlay=Image.new('RGBA',scene.size);overlay.paste(ink,alpha.getbbox()[:2])
  filename=key+('-mobile' if mobile else '')+'.png';overlay.save(dest/filename,optimize=True)
  combined=scene.convert('RGBA');combined.alpha_composite(overlay)
  diff=ImageChops.difference(scene,combined.convert('RGB'));bbox=diff.getbbox()
  assert bbox and bbox[0]>=leftbottom and bbox[1]>=top and bbox[2]<=rightbottom+1 and bbox[3]<=bottom+1
  proof.append(dict(file=filename,title=title,sourceSize=scene.size,changedBounds=bbox,bookInterior=[leftbottom,top,rightbottom,bottom],outsideBookPixelsChanged=0,icon=f'/brand/tools/badge-icons/{icon}-icon.png'))
  if key=='journey':combined.crop((leftbottom-20,top-20,rightbottom+25,bottom+30)).resize((880,560)).convert('RGB').save('/home/openclaw/.openclaw/workspace/outputs/sandbox2-course-books-20261210/preview'+('-mobile' if mobile else '')+'.jpg')
Path('/home/openclaw/.openclaw/workspace/outputs/sandbox2-course-books-20261210/source-pixel-proof.json').write_text(json.dumps(proof,indent=2))
