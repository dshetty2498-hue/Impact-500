"""Discover alternate company reports; preserve all failed attempts."""
import importlib.util,json,re,html,concurrent.futures as cf,requests
from pathlib import Path
from urllib.parse import urljoin,urlparse
spec=importlib.util.spec_from_file_location('collector',Path(__file__).with_name('collect-v5-evidence.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
root=m.root;facts=m.data;out=root/'research/evidence/v5';cache=Path('/tmp/impact-sources')
previous=json.load(open('/tmp/before.json'))['companies'];indexes={c['slug']:i for i,c in enumerate(previous,1)}
manual={'usaa':['https://static.usaa.com/content/dam/digital/documents/pdf/brand/2025-annual-report-to-members.pdf'],'general-mills':['https://globalresponsibility.generalmills.com/'],'yum-china-holdings':['https://ir.yumchina.com/system/files-encrypted/nasdaq_kms/assets/2026/04/08/6-45-10/Yum%20China%202025%20Sustainability%20Report.pdf']}
pattern=r'sustainab|responsib|annual.report|impact.report|citizenship|community.report|esg|corporate.giving'
def run(slug):
 p=out/(slug+'.json');record=json.load(open(p));c=facts[slug];urls=manual.get(slug,[])[:];seeds=[u for u in [c.get('ir'),c.get('website')] if u];errors=[];discovery=[]
 for prefix in ['site','docs']:
  f=cache/(prefix+str(indexes.get(slug,0)))
  if f.exists():
   try:
    a=json.load(open(f))
    if prefix=='site':urls += [u for label,u in a[1] if re.search(pattern,label+' '+u,re.I)]
    else:urls += a[2]
   except Exception:pass
 seen=set()
 for url in seeds[:2]:
  try:
   r=requests.get(url,timeout=(5,12));r.raise_for_status()
   for href,label in re.findall(r'<a\b[^>]+href=[\"\x27]([^\"\x27]+)[\"\x27][^>]*>(.*?)</a>',r.text,re.S|re.I):
    if re.search(pattern,href+' '+re.sub('<[^>]+>',' ',label),re.I):
     target=urljoin(r.url,html.unescape(href))
     if target.startswith('https://'):urls.append(target)
  except Exception as e:errors.append({'url':url,'error':str(e)[:180]})
 for url in list(dict.fromkeys(urls))[:10]:
  if url in seen:continue
  seen.add(url)
  try:
   source=m.fetch(url);source['discoveryMethod']='alternate official report link';record['sources'].append(source)
   if len(record['sources'])>=2:break
  except Exception as e:errors.append({'url':url,'error':str(e)[:180]})
 record['alternateSourceAttempts']=errors;record['status']='candidates collected' if record['sources'] else 'alternate source discovery required';p.write_text(json.dumps(record,indent=2)+'\n');print(slug,len(record['sources']),flush=True)
if __name__=='__main__':
 slugs=[p.stem for p in out.glob('*.json') if p.name!='summary.json' and not json.load(open(p))['sources']]
 with cf.ThreadPoolExecutor(12) as pool:list(pool.map(run,slugs))
 records=[json.load(open(p)) for p in out.glob('*.json') if p.name!='summary.json'];summary={'companies':len(records),'documents':sum(len(r['sources']) for r in records),'companiesWithDocuments':sum(bool(r['sources']) for r in records),'reviewedAssessments':0};(out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(summary)
