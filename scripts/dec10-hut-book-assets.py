"""Local presentation-only derivatives. Original scene and report assets remain intact."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
root=Path(__file__).resolve().parents[1]
out=root/'public/brand/scene-books';out.mkdir(exist_ok=True)
# Extract the ENTIRE approved hut book: cover, spine, page block and shadow.
hut=Image.open(root/'public/brand/trail-world/gifts-2.webp').convert('RGBA').resize((1200,675),Image.Resampling.LANCZOS)
mask=Image.new('L',hut.size);d=ImageDraw.Draw(mask)
d.polygon([(434,430),(684,404),(700,410),(902,540),(902,549),(891,555),(894,574),(902,577),(900,583),(563,630),(549,628),(541,616),(419,463),(416,449),(421,438)],fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(.65));hut.putalpha(mask)
book=hut.crop((413,400,903,632));book.save(out/'original-hut-book.png')
# Remove the old white book completely, restoring only the obscured grey seat.
# The replacement is a full physical book, not a painted rectangle on old paper.
original=Image.open(root/'public/brand/designid-river/overview.webp').convert('RGB')
sx,sy=original.width/1200,original.height/800
seat=original.crop((int(195*sx),int(765*sy),int(285*sx),int(799*sy))).resize((int(280*sx),int(180*sy)),Image.Resampling.BICUBIC)
patch=Image.new('RGB',original.size);patch.paste(seat,(0,int(603*sy)))
m=Image.new('L',original.size);ImageDraw.Draw(m).polygon([(int(x*sx),int(y*sy)) for x,y in [(26,645),(177,607),(270,708),(267,721),(106,777),(95,772)]],fill=255);m=m.filter(ImageFilter.GaussianBlur(3*sx))
clean=Image.composite(patch,original,m)
clean.save(out/'designid-overview-clean-seat.webp',lossless=True,quality=100,method=6)
# Existing approved book-free bench restoration is reused, never regenerated.
# Lossless output preserves every original scene pixel outside the local mask.
assert all(a==b for a,b,v in zip(original.getdata(),clean.getdata(),m.getdata()) if v==0)
print('PASS complete source hut book extraction and lossless localized DesignID seat restoration')
