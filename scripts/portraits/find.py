from pathlib import Path
import json,requests,re,html,concurrent.futures as cf,threading,unicodedata,time,sys
from PIL import Image,ImageOps
from io import BytesIO
root=Path(__file__).resolve().parents[2]
D=root/'.cache/ceo-portraits';D.mkdir(parents=True,exist_ok=True)
data=json.loads((root/'data/company-facts.generated.json').read_text())
names={slug:slug.replace('-',' ') for slug in data}
def clean(s):return " ".join(html.unescape(re.sub("<[^>]*>"," ",s)).split())
def norm(s):return re.sub(r'[^a-z0-9 ]',' ',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower())
def words(s):return [w for w in norm(s).split() if len(w)>1 and w not in ('jr','sr','iii','ii','iv')]
_lock=threading.Lock()
_next_request=0.0
_cache=D/'http-cache'
_cache.mkdir(parents=True,exist_ok=True)
def get(url,params=None):
 global _next_request
 import hashlib,random
 from email.utils import parsedate_to_datetime
 key=hashlib.sha256((url+json.dumps(params,sort_keys=True)).encode()).hexdigest()
 cache=_cache/key
 if cache.exists():
  r=requests.Response();r.status_code=200;r._content=cache.read_bytes();r.url=url
  return r
 for attempt in range(6):
  with _lock:
   wait=max(0,_next_request-time.monotonic())
   if wait:time.sleep(wait)
   _next_request=time.monotonic()+3
  r=requests.get(url,params=params,headers={'User-Agent':'Impact500 portrait research; contact: dshetty2498@gmail.com'},timeout=30)
  if r.status_code in (429,503):
   delay=min(900,30*2**attempt)+random.uniform(0,3)
   retry=r.headers.get('Retry-After')
   if retry:
    try:delay=max(delay,float(retry))
    except ValueError:
     try:delay=max(delay,parsedate_to_datetime(retry).timestamp()-time.time())
     except (ValueError,TypeError):pass
   with _lock:_next_request=max(_next_request,time.monotonic()+delay)
   print(f'Provider returned {r.status_code}; pausing {delay:.0f}s before retry.',file=sys.stderr,flush=True)
   continue
  r.raise_for_status()
  if params and r.headers.get('content-type','').startswith('application/json'):
   payload=r.json()
   if payload.get('error'):raise ValueError('Provider API error: '+str(payload['error']))
  cache.write_bytes(r.content)
  return r
 raise ValueError('Provider still throttling after six attempts; rerun later to resume cached requests')
def api(lang,**kw):return get('https://'+lang+'/w/api.php',dict(format='json',formatversion=2,action='query',**kw)).json().get('query',{}).get('pages',[])
def run(pair):
 slug,c=pair
 if c.get('photo'):return
 if (D/(slug+'.json')).exists():return
 try:
  person=c['ceo']; name=words(person)
  if len(name)<2 or '/' in person or ' and ' in person:return
  co=names.get(slug,slug); company=next(w for w in words(co) if w not in ('the','group'))
  hits=api('en.wikipedia.org',generator='search',gsrsearch='"'+name[-1]+'" "'+company+'" '+name[0],gsrlimit=4,prop='pageimages|extracts',piprop='name',pilicense='free',exintro=1,explaintext=1)
  for h in hits:
   title=h['title'];intro=h.get('extract',''); fn=h.get('pageimage',''); tw=words(title)
   if not fn or name[-1] not in tw or name[0] not in words(intro+' '+title) or company not in norm(intro) or not re.search(r'executive|CEO|president|chairman|chairwoman|business',intro,re.I):continue
   if not fn.lower().endswith(('.jpg','.jpeg','.png')):continue
   files=api('commons.wikimedia.org',titles='File:'+fn,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=500)
   if not files or not files[0].get('imageinfo'):continue
   f=files[0];inf=f['imageinfo'][0]; ext=inf['extmetadata']
   m=lambda key: clean(ext.get(key,{}).get('value',''))
   lic=m('LicenseShortName');desc=m('ImageDescription');artist=m('Artist')
   if not re.fullmatch(r'CC (BY(-SA)? [1-4]\.0|0)|CC0( 1.0)?|Public domain',lic,re.I) or not artist:continue
   if name[-1] not in words(fn+' '+desc):continue
   raw=get(inf.get('thumburl') or inf['url']).content
   im=ImageOps.exif_transpose(Image.open(BytesIO(raw))).convert('RGB');im.thumbnail((720,720));im.save(D/(slug+'.jpg'))
   out={'ceo':person,'title':title,'file':fn,'desc':desc[:280],'intro':intro[:400],'url':'https://commons.wikimedia.org/?curid='+str(f['pageid']),'credit':artist,'license':lic,'licenseUrl':m('LicenseUrl')}
   (D/(slug+'.json')).write_text(json.dumps(out));print(slug,person,fn,flush=True);break
 except Exception as e:print('ERR',slug,str(e)[:100],file=sys.stderr,flush=True)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(1) as ex:list(ex.map(run,data.items()))
