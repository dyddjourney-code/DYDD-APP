from PIL import Image,ImageChops,ImageFilter
from pathlib import Path
import json,sys
root=Path(sys.argv[1]);results=[]
for width in [1280,390]:
 a=Image.open(root/f'{width}-a.png').convert('RGB');b=Image.open(root/f'{width}-b.png').convert('RGB');g=json.loads((root/f'{width}-geometry.json').read_text())
 alpha=Image.open(g['maskFile']).convert('RGBA').getchannel('A');alpha=alpha.resize((round(g['width']),round(g['height'])),Image.Resampling.BICUBIC)
 support=Image.new('L',a.size);support.paste(alpha,(round(g['x']),round(g['y'])));support=support.point(lambda v:255 if v>0 else 0).filter(ImageFilter.MaxFilter(9))
 diff=ImageChops.difference(a,b);changed=diff.convert('L').point(lambda v:255 if v else 0);outside=ImageChops.multiply(changed,ImageChops.invert(support));n=sum(changed.histogram()[1:]);bad=sum(outside.histogram()[1:]);diff.point(lambda v:min(255,v*4)).save(root/f'{width}-difference.png')
 row={'width':width,'changedPixels':n,'changedOutsideRegisteredWaterSupport':bad,'supportPaddingPixels':4,'status':'PASS' if n>0 and bad==0 else 'FAIL'};results.append(row);assert row['status']=='PASS',row
(root/'pixel-verification.json').write_text(json.dumps({'status':'PASS','results':results,'limits':'Chromium native viewport captures. Exact stationary outside-water pixels with 4px alpha-edge antialias tolerance; does not certify physical Safari or report every scene motion aesthetic.'},indent=2));print('PASS stationary terrain / localized water pixels',results)
