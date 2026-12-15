"""Import user workbook categories; independently verify complete NIV passages.
Requires beautifulsoup4. Input is read with stdlib XLSX XML (no spreadsheet changes).
Raw publisher HTML stays in review outputs; committed JSON carries URL + SHA256.
"""
import argparse, concurrent.futures, datetime, hashlib, json, pathlib, re, urllib.parse, urllib.request, zipfile
import xml.etree.ElementTree as E
from bs4 import BeautifulSoup
ap=argparse.ArgumentParser();ap.add_argument('workbook');ap.add_argument('output');args=ap.parse_args()
source=pathlib.Path(args.workbook);out=pathlib.Path(args.output);(out/'source-html').mkdir(parents=True,exist_ok=True)
z=zipfile.ZipFile(source);ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
ss=[''.join(x.itertext()) for x in E.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si',ns)]if'xl/sharedStrings.xml'in z.namelist()else[]
rows=[]
for row in E.fromstring(z.read('xl/worksheets/sheet1.xml')).findall('.//s:row',ns)[1:]:
 vals={}
 for c in row.findall('s:c',ns):
  v=c.find('s:v',ns);t=c.get('t');vals[re.sub(r'\d','',c.get('r'))]=ss[int(v.text)]if t=='s'and v is not None else ''.join(c.find('s:is',ns).itertext())if t=='inlineStr'else v.text if v is not None else ''
 if vals.get('C'):rows.append({'sourceRow':int(row.get('r')),'category':vals['A'],'sourceTopic':vals['B'],'reference':vals['C'].replace('–','-'),'workbookText':vals['D']})
topics=['Salvation','Good Works','Abundance','Rest','Purpose','Weakness','Providence','New Creation','Belonging','Freedom','Redemption','Creation','Placement','Diversity','Devotion','Faith','Wisdom','Care','Faithfulness','Peacemaking','Renewal','Completion','Priorities','Learning','Growth','Discipleship','Skill','Work','Service','Equipping','Gifts','Empowerment','Distribution','Providence','Restoration','Testimony','Unity','Peace','Courage','Delight','Guidance','Treasure','Compassion','Light','Fruitfulness','Justice','Service']
assert len(rows)==len(topics)==47
refs=list(dict.fromkeys([r['reference']for r in rows]+['Psalm 119:11','Psalm 56:3']))
def fetch(ref):
 url='https://www.biblegateway.com/passage/?'+urllib.parse.urlencode({'search':ref,'version':'NIV'})
 name=re.sub('[^a-z0-9]+','-',ref.lower())+'.html';p=out/'source-html'/name
 raw=p.read_bytes()if p.exists()else urllib.request.urlopen(url,timeout=45).read()
 p.write_bytes(raw);s=BeautifulSoup(raw,'html.parser');root=s.select_one('.passage-text .version-NIV')
 if root is None:raise ValueError('NIV not returned: '+ref)
 for x in root.select('sup,h3,h4,.chapternum,.footnotes,.crossrefs,.full-chap-link'):x.decompose()
 spans=root.select('.std-text .text');text=' '.join(x.get_text() for x in spans);text=re.sub(r'\s+',' ',text).strip()
 nums=sorted(set(int(m.group(1)) for x in spans for cl in x.get('class',[])if(m:=re.search(r'-\d+-(\d+)$',cl))))
 match=re.search(r':(\d+)(?:-(\d+))?$',ref);expected=list(range(int(match[1]),int(match[2]or match[1])+1))
 if nums!=expected or not text:raise ValueError('Verse coverage mismatch '+ref+':'+str(nums))
 return ref,{'text':text,'sourceUrl':url,'sourceHtmlSha256':hashlib.sha256(raw).hexdigest(),'verifiedVerseNumbers':nums}
with concurrent.futures.ThreadPoolExecutor(max_workers=4)as pool:passages=dict(pool.map(fetch,refs))
for row,topic in zip(rows,topics):
 row.update(id='design-'+str(row['sourceRow']).zfill(3),topic=topic,translation='NIV',**passages[row['reference']])
 row['workbookTextStatus']='complete passage'if re.sub(r'\W','',row['workbookText']).lower()==re.sub(r'\W','',row['text']).lower()else'workbook excerpt or wording differs; complete verified NIV used'
package={'id':'dydd-design','title':'DYDD DESIGN','translation':'NIV','sourceWorkbook':source.name,'sourceWorkbookSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourceSheet':E.fromstring(z.read('xl/workbook.xml')).find('s:sheets/s:sheet',ns).get('name'),'verifiedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'verificationSource':'Bible Gateway, New International Version (publisher-licensed NIV); no locally configured Biblia credential found. Workbook defines categories/references, not verified translation wording.','cardOrder':'topic → text → reference','cards':rows,'starterCards':[dict(id=id,topic=topic,subtopic='',reference=ref,translation='NIV',**passages[ref])for id,topic,ref in [('p11911','Faithfulness','Psalm 119:11'),('p563','Trust','Psalm 56:3')]]}
pathlib.Path('lib/scripture/design-memory.json').write_text(json.dumps(package,ensure_ascii=False,indent=2)+'\n');(out/'design-memory.json').write_text(json.dumps(package,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'cards':len(rows),'categories':{c:sum(r['category']==c for r in rows)for c in dict.fromkeys(r['category']for r in rows)},'uniqueMainPassages':len(set(r['reference']for r in rows)),'verifiedPassagesIncludingStarter':len(passages),'sourceRowsNeedingFullNiv':sum(r['workbookTextStatus']!='complete passage'for r in rows)},indent=2))
