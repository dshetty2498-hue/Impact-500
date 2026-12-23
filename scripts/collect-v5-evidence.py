"""Collect traceable primary-source candidates. Retrieval never assigns scores."""
from pathlib import Path
import concurrent.futures as cf,hashlib,html,json,re,subprocess,tempfile,time,requests,threading
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'data/company-facts.generated.json').read_text())
out=root/'research/evidence/v5';out.mkdir(parents=True,exist_ok=True)
patterns={'community':r'charitable|philanthrop|volunteer|community investment|matching gift|foundation grant', 'conduct':r'ethics hotline|code of conduct|anti.corruption|whistleblow|compliance training', 'outcomes':r'people served|meals delivered|beneficiar|program evaluation', 'assurance':r'independent assurance|limited assurance|reasonable assurance'}
request_lock=threading.Lock()
next_request=0.0
def fetch(url):
 global next_request
 with request_lock:
  delay=max(0,next_request-time.monotonic())
  if delay:time.sleep(delay)
  next_request=time.monotonic()+.25
 started=time.monotonic()
 r=requests.get(url,headers={'User-Agent':'Impact500 research contact dshetty2498@gmail.com'},timeout=(5,12),stream=True)
 r.raise_for_status();chunks=[];size=0
 for chunk in r.iter_content(65536):
  if time.monotonic()-started>45:raise TimeoutError('Document retrieval exceeded 45 seconds')
  size+=len(chunk)
  if size>25000000:raise ValueError('Document exceeds 25 MB retrieval limit')
  chunks.append(chunk)
 raw=b''.join(chunks)
 if raw.startswith(b'%PDF'):
  with tempfile.TemporaryDirectory() as td:
   p=Path(td)/'source.pdf';p.write_bytes(raw)
   result=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,timeout=25)
   if result.returncode:raise ValueError('PDF text extraction failed')
   text=result.stdout.decode(errors='replace')
 else:
  text=raw.decode(errors='replace');text=re.sub(r'<(script|style)\b.*?</\1>',' ',text,flags=re.S|re.I);text=html.unescape(re.sub('<[^>]+>',' ',text))
 text=' '.join(text.split())
 if len(text)<500:raise ValueError('No substantive document text retrieved')
 snippets=[]
 for category,pattern in patterns.items():
  m=re.search(pattern,text,re.I)
  if m:
   # Brief discovery excerpt; every candidate still requires contextual review.
   snippet=' '.join(text[max(0,m.start()-55):m.end()+130].split()[:20])
   snippets.append({'category':category,'excerpt':snippet})
 return {'url':url,'resolvedUrl':r.url,'sha256':hashlib.sha256(raw).hexdigest(),'accessedOn':'2026-12-22','characters':len(text),'candidates':snippets,'reviewStatus':'unreviewed'}
def company(pair):
 slug,c=pair;p=out/(slug+'.json')
 if p.exists():return
 sources=[];errors=[]
 urls=list(dict.fromkeys(u for u in [c.get('report'),c.get('filing')] if u))
 for url in urls:
  try:sources.append(fetch(url))
  except Exception as e:errors.append({'url':url,'error':str(e)[:180]})
 record={'companySlug':slug,'status':'candidates collected' if sources else 'retrieval blocked' if urls else 'source discovery required','sources':sources,'errors':errors,'scoringStatus':'requires evidence review'}
 p.write_text(json.dumps(record,indent=2)+'\n');print(slug,len(sources),flush=True)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(24) as pool:list(pool.map(company,data.items()))
 records=[json.loads(p.read_text()) for p in out.glob('*.json') if p.name!='summary.json']
 summary={'companies':len(records),'documents':sum(len(r['sources']) for r in records),'companiesWithDocuments':sum(bool(r['sources']) for r in records),'reviewedAssessments':0}
 (out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(summary)
