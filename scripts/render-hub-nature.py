from PIL import Image,ImageDraw,ImageFilter,ImageFont
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/brand'; out=root/'hub-nature'; out.mkdir(exist_ok=True)
# Image-space water polygons trace only wet channels left of the rope walkway.
assets=[('camp-stream','sandbox2-jungle.webp',[(452,788),(472,758),(503,740),(527,724),(544,702),(553,682),(571,673),(592,667),(587,683),(568,704),(561,735),(547,753),(522,773),(497,795),(472,807)]),('camp-stream-low','sandbox2-jungle.webp',[(476,826),(493,812),(516,804),(534,811),(527,831),(517,847),(536,862),(566,870),(576,891),(562,917),(546,936),(513,940),(527,913),(536,890),(512,876),(496,854)]),
('discovery-leaf-a','environments/archive-closed-trails-20261202.webp',[(281,114),(293,114),(300,124),(300,140),(293,155),(285,144),(282,132)]),('discovery-leaf-b','environments/archive-closed-trails-20261202.webp',[(304,119),(316,123),(325,135),(326,148),(314,143),(307,133)]),('discovery-leaf-c','environments/archive-closed-trails-20261202.webp',[(395,273),(408,270),(416,272),(410,280),(400,287),(386,290)]),
('fieldkit-leaf-a','environments/fieldkit-window-corner.webp',[(47,329),(68,305),(99,283),(132,273),(169,271),(143,287),(117,306),(90,329),(66,347),(48,350)]),('fieldkit-leaf-b','environments/fieldkit-window-corner.webp',[(277,365),(293,365),(314,370),(332,382),(338,394),(316,386),(296,381)]),('fieldkit-leaf-c','environments/fieldkit-window-corner.webp',[(266,16),(274,18),(279,29),(274,43),(263,34),(259,25)])]
registrations={}
for name,src,pts in assets:
 im=Image.open(root/src).convert('RGBA');mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(pts,fill=255);mask=mask.filter(ImageFilter.GaussianBlur(.65));box=mask.getbbox(); crop=im.crop(box);crop.putalpha(mask.crop(box));crop.save(out/(name+'.png'));registrations[name]=list(box)
# Preserve the original gold TRAILS and leather; add matching small gold DYDD above it.
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',30)
t=Image.new('RGBA',(180,44));d=ImageDraw.Draw(t);d.text((90,0),'DYDD',font=font,anchor='mt',fill=(214,180,100,235),stroke_width=0);t=t.resize((83,13),Image.Resampling.LANCZOS);t.save(out/'book-dydd.png')
import json
(out/'registrations.json').write_text(json.dumps(registrations,indent=2)+'\n')

# Source-backed glass crops for the two close-up rooms, feathered to the bulb.
for scene,src,lamps in [("desk","ranger-desk-counter",[(50.4,15.4,3.1,6.8),(34.3,22,1.3,3.8),(75.3,22,1.3,3.8),(12.3,56.5,2.2,6.2)]),("fieldkit","fieldkit-window-corner",[(48.65,15,1.2,3.5),(58.23,27.43,.9,2.3),(85.84,10.44,2.4,6.2),(77.57,27.61,.9,2.3)])]:
 im=Image.open(root/("environments/"+src+".webp")).convert("RGBA")
 for i,(x,y,w,h) in enumerate(lamps):
  px,py,pw,ph=x*16.72,y*9.41,w*16.72,h*9.41
  bounds=(round(px-pw/2),round(py-ph/2),round(px+pw/2),round(py+ph/2));crop=im.crop(bounds)
  mask=Image.new("L",crop.size);ImageDraw.Draw(mask).ellipse((2,2,crop.width-3,crop.height-3),fill=255);mask=mask.filter(ImageFilter.GaussianBlur(2));crop.putalpha(mask);crop.save(out/(scene+"-glass-"+str(i)+".png"))
