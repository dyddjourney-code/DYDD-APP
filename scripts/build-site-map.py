from pathlib import Path
import xml.etree.ElementTree as E,json,re
repo=Path(__file__).resolve().parent.parent; root=repo.parent.parent; src=repo/'docs/artwork/dydd-site-map-approved.svg'
s=src.read_text().replace('DYD Site Map','DYDD Site Map').replace('eyebrow','map-eyebrow'); E.register_namespace('','http://www.w3.org/2000/svg'); E.register_namespace('xlink','http://www.w3.org/1999/xlink'); tree=E.fromstring(s);ns='{http://www.w3.org/2000/svg}'
# Global text rules must never leak into the rest of the page.
style=tree.find(ns+'style');style.text=re.sub(r'(^|})([^{}]+){',lambda m:m[1]+','.join('.dydd-sitemap-art '+v.strip() for v in m[2].split(','))+'{',style.text)
tree.attrib.pop('aria-labelledby',None);
for el in [tree.find(ns+'title'),tree.find(ns+'desc')]:el.attrib.pop('id',None)
tree.set('class','dydd-sitemap-art');tree.set('role','group');tree.set('aria-label','DYDD Site Map destinations')
links=[]
def wrap(el,href):
 par=next(p for p in tree.iter() if el in list(p));i=list(par).index(el);par.remove(el);a=E.Element(ns+'a',{'href':href,'aria-label':el.text.replace('  ↗','')});a.append(el);par.insert(i,a);links.append({'label':el.text.replace('  ↗',''),'href':href})
for a in list(tree.iter(ns+'a')):
 t=a.find(ns+'text');links.append({'label':t.text.replace('  ↗',''),'href':a.get('href')});a.set('aria-label',t.text.replace('  ↗',''))
map={ 'Ranger Desk':'/base-camp?scene=desk','Ask the Ranger':'/base-camp?scene=desk&ask=ranger','Ranger Station':'/base-camp?scene=station','Discovery Center':'/base-camp?scene=classroom','Explore trails':'/base-camp?scene=classroom&book=open','Outfitter':'/outfitter','Upper Floor Chapel':'/base-camp?scene=chapel','Fireside':'/base-camp?scene=fireside','UP TO CHAPEL':'/base-camp?scene=chapel','DISCOVERY MAP TABLE':'/base-camp?scene=relief','WELCOME TO BASE CAMP':'/base-camp?scene=camp'}
for t in list(tree.iter(ns+'text')):
 if t.text in map:wrap(t,map[t.text])
# Split only the original grouped lines, preserving their exact baselines and typography.
groups={ 'DYDD Journey · DesignID':[('DYDD Journey','/journey'),('DesignID','/designid')], 'Spiritual Gifts · Fruitful Life 360':[('Spiritual Gifts','/spiritual-gifts?channel=app'),('Fruitful Life 360','/fruitlife360')], 'DesignPD':[('DesignPD','/designpd')],'Bible Plans · CARE · Testimonies':[(x,'/outfitter?tool='+k) for x,k in [('Bible Plans','bible-plans'),('CARE','care'),('Testimonies','testimonies')]],'Resources · Capacity Planning':[(x,'/outfitter?tool='+k) for x,k in [('Resources','resources'),('Capacity Planning','capacity')]],'Created · Lost · Found':[(x,'/base-camp?scene=chapel&wall=left#'+x.lower()) for x in ['Created','Lost','Found']], 'Workmanship · Peace · Doubts':[(x,'/base-camp?scene=chapel&wall=right#'+x.lower()) for x in ['Workmanship','Peace','Doubts']]}
# Font metrics match approved DejaVu font rather than guessed character widths.
from PIL import ImageFont
for t in list(tree.iter(ns+'text')):
 if t.text not in groups:continue
 items=groups[t.text];par=next(p for p in tree.iter() if t in list(p));idx=list(par).index(t);par.remove(t);x=float(t.get('x'));font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',int(t.get('font-size')))
 for j,(label,href) in enumerate(items):
  el=E.Element(ns+'text',dict(t.attrib));el.set('x',str(x));el.text=label;a=E.Element(ns+'a',{'href':href,'aria-label':label});a.append(el);par.insert(idx+j*2,a);links.append({'label':label,'href':href});
  if j<len(items)-1:
   dot=E.Element(ns+'text',dict(t.attrib));dot.set('x',str(x+font.getlength(label)));dot.text=' · ';par.insert(idx+j*2+1,dot)
  x+=font.getlength(label+' · ')
s=E.tostring(tree,encoding='unicode');(repo/'components/site-map-art.json').write_text(json.dumps(s));(repo/'public/brand/dydd-site-map.svg').write_text(s)
out=root/'outputs/sitemap-popup-20261218';out.mkdir(exist_ok=True);(out/'dydd-site-map.svg').write_text(s);(out/'links.json').write_text(json.dumps([{'label':a.get('aria-label'),'href':a.get('href')} for a in tree.iter(ns+'a')],indent=2));(out/'dydd-site-map.html').write_text('<!doctype html><html><meta charset="utf-8"><title>DYDD Site Map</title><style>body{margin:0}svg{width:100%;height:auto;display:block}</style>'+s+'</html>')
print(len(links),'navigation labels')
