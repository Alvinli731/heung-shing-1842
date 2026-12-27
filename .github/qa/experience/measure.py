"""Compare two checkout roots on one local server. Chromium 390x844, cold HTTP cache."""
from playwright.sync_api import sync_playwright
from statistics import median
import json,sys,time
from pathlib import Path
runs=[]
def run(tag):
 ctx=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,device_scale_factor=2)
 p=ctx.new_page()
 session=ctx.new_cdp_session(p)
 session.send('Network.enable')
 session.send('Network.emulateNetworkConditions',dict(offline=False,latency=40,downloadThroughput=1250000,uploadThroughput=625000))
 active=set()
 p.on("request",lambda req:active.add(req))
 for ev in ('requestfinished','requestfailed'):
  p.on(ev,lambda req:active.discard(req))
 p.add_init_script("""localStorage.setItem('hc-office',JSON.stringify({music:0,voice:0}));window.lastPaint=0;new PerformanceObserver(list=>lastPaint=list.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true});""")
 p.goto('http://127.0.0.1:3581/'+tag+'/',wait_until='networkidle')
 def stats():
  p.wait_for_timeout(240)
  p.evaluate('document.fonts.ready.then(()=>true)')
  deadline=time.monotonic()+22
  while active and time.monotonic()<deadline:p.wait_for_timeout(100)
  assert not active, [req.url for req in active]
  p.wait_for_timeout(120)
  resources=p.evaluate("""()=>['navigation','resource'].flatMap(t=>performance.getEntriesByType(t).map(e=>[e.name.split('/').at(-1),e.transferSize]))""")
  resources=[x for x in resources if x[1]>0]
  return [len(resources),sum(x[1] for x in resources),resources]
 def press(key):
  return round(p.evaluate("""k=>new Promise(done=>{let el=document.querySelector('[data-do="'+k+'"]');let start=performance.now();el.click();requestAnimationFrame(()=>requestAnimationFrame(()=>done(performance.now()-start)))})""",key),1)
 n,size,assets=stats()
 row=dict(tag=tag,requests=n,bytes=size,assets=assets)
 row.update(p.evaluate("""()=>({fcp:performance.getEntriesByName('first-contentful-paint')[0].startTime,lcp:lastPaint,ready:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd})"""))
 assert not any('mp3' in x[0] for x in assets)
 row['choose']=press('choose-intro m')
 stats()
 row['accept']=press('accept-intro')
 p.wait_for_load_state('networkidle')
 row['startN'],row['startB'],row['caseAssets']=stats()
 press('home');p.wait_for_selector('.atlas');p.wait_for_load_state('networkidle')
 pre=stats()
 row['files']=press('files')
 p.wait_for_load_state('networkidle')
 post=stats()
 row['filesN']=post[0]-pre[0];row['filesB']=post[1]-pre[1]
 assert row['filesB']>0 and any(x[0]=='counter0.webp' for x in row['caseAssets'])
 row['catalogue']=post[2][pre[0]:]
 runs.append(row)
 print(tag,n,size,row['fcp'],row['lcp'],row['startB'],row['filesB'],flush=True)
 ctx.close()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 print(b.version,flush=True)
 for i in range(int(sys.argv[1])):
  for tag in (['base','new'] if i%2==0 else ['new','base']):
   run(tag)
   Path('samples.json').write_text(json.dumps(runs,indent=1))
 for tag in ['base','new']:
  print(tag,{k:median(r[k] for r in runs if r['tag']==tag) for k in runs[0] if isinstance(runs[0][k],(int,float))})
