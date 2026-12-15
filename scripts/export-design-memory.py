"""Create portable XLSX and plain-text review copies from verified structured cards."""
import collections, json, pathlib, shutil, sys, zipfile
import xml.etree.ElementTree as E
from xml.sax.saxutils import escape
p=json.loads(pathlib.Path('lib/scripture/design-memory.json').read_text());out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
rows=[['Category','Topic','NIV verse text','Reference','Workbook row','Original subtopic','Original workbook text','NIV verification URL','Verification / source note']]
for c in p['cards']:rows.append([c['category'],c['topic'],c['text'],c['reference'],str(c['sourceRow']),c['sourceTopic'],c['workbookText'],c['sourceUrl'],c['workbookTextStatus']])
summary=[['DYDD DESIGN memory verse library','Verified NIV review copy'],['Cards',str(len(p['cards']))],['Distinct passages',str(len(set(c['reference']for c in p['cards'])))],['Workbook SHA256',p['sourceWorkbookSha256']],['Workbook',p['sourceWorkbook']],['Verification',p['verificationSource']],['Card sequence',p['cardOrder']],['Verified at',p['verifiedAt']],['Translation','NIV'],['Source wording','Workbook includes abbreviated / altered quotations; full NIV passages independently retrieved. Source references/categories retained.'],['Scope','Sandbox2 Outfitter Scripture Memory only; custom browser cards and other projects unchanged.']]+[[k,str(v)]for k,v in collections.Counter(c['category']for c in p['cards']).items()]
N='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
def col(n):
 s=''
 while n:n,r=divmod(n-1,26);s=chr(65+r)+s
 return s
def sheet(data,widths):
 root=E.Element('worksheet',xmlns=N);views=E.SubElement(root,'sheetViews');v=E.SubElement(views,'sheetView',workbookViewId='0');E.SubElement(v,'pane',ySplit='1',topLeftCell='A2',activePane='bottomLeft',state='frozen');cols=E.SubElement(root,'cols')
 for i,w in enumerate(widths,1):E.SubElement(cols,'col',min=str(i),max=str(i),width=str(w),customWidth='1')
 sd=E.SubElement(root,'sheetData')
 for i,row in enumerate(data,1):
  rr=E.SubElement(sd,'row',r=str(i),ht='70'if i>1 else'28',customHeight='1')
  for j,val in enumerate(row,1):
   c=E.SubElement(rr,'c',r=col(j)+str(i),t='inlineStr',s='1'if i==1 else'0');t=E.SubElement(E.SubElement(c,'is'),'t');t.text=val
 if len(data)>20:E.SubElement(root,'autoFilter',ref='A1:'+col(len(data[0]))+str(len(data)))
 return E.tostring(root,encoding='utf-8',xml_declaration=True)
f=out/'DYDD-DESIGN-memory-review.xlsx'
with zipfile.ZipFile(f,'w',zipfile.ZIP_DEFLATED)as z:
 z.writestr('[Content_Types].xml','''<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>''')
 z.writestr('_rels/.rels','''<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>''')
 z.writestr('xl/workbook.xml','''<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Verse library" sheetId="1" r:id="rId1"/><sheet name="Source and counts" sheetId="2" r:id="rId2"/></sheets></workbook>''')
 z.writestr('xl/_rels/workbook.xml.rels','''<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>''')
 z.writestr('xl/styles.xml','''<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF425D41"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>''')
 z.writestr('xl/worksheets/sheet1.xml',sheet(rows,[16,20,105,26,15,32,80,60,56]));z.writestr('xl/worksheets/sheet2.xml',sheet(summary,[27,120]))
(out/'DYDD-DESIGN-memory-review.txt').write_text('DYDD DESIGN — 47 NIV memory cards\nTopic → text → reference\n\n'+'\n\n'.join(c['category']+' / '+c['topic']+'\n'+c['text']+'\n'+c['reference']for c in p['cards'])+'\n\nSource workbook: '+p['sourceWorkbook']+'\nNIV verified against Bible Gateway. The XLSX includes row-level sources and original workbook quotations.\n',encoding='utf-8')
public=pathlib.Path('public/downloads');public.mkdir(exist_ok=True);shutil.copyfile(f,public/f.name)
with zipfile.ZipFile(f)as z:
 assert z.testzip()is None
 for name in z.namelist():E.fromstring(z.read(name))
 assert len(E.fromstring(z.read('xl/worksheets/sheet1.xml')).findall('.//{'+N+'}row'))==48
print('XLSX and TXT exported; XLSX ZIP/XML and 47 card rows verified.')
