"""Replay all cases from a genuine completed-state.json from fifteen.py.
Run e.g. python sweep.py phone/clean/completed-state.json
"""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from fifteen import JOURNEY,ZONE

def verify(p,width,height,out,url):
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("response",lambda r:errors.append(f"{r.status} {r.url}") if r.status>=400 else None)
    p.set_default_timeout(7000)
    p.goto(url)
    assert p.evaluate("completed()===23 && ids.every(unlocked)")
    def tap(key):
        scope='dialog[open] ' if key.startswith(('open ','close','restart','zoom','mute')) else ''
        p.locator(f'{scope}[data-do="{key}"]:visible').first.tap()
    records=[]
    def check(name,snap=False):
        sizes = p.evaluate("""() => [document.documentElement,...document.querySelectorAll(
            'dialog[open], dialog[open] .fac,dialog[open] .fac-copy,dialog[open] .fac-art, .sceneart, .people, .zonehead')]
            .filter(x=>x.clientWidth && x.scrollWidth>x.clientWidth+1)
            .map(e=>[e.tagName,e.className,e.clientWidth,e.scrollWidth])""")
        if sizes: print('overflow',width,name,sizes,flush=True)
        if snap or sizes: p.screenshot(path=out/f"{width}-{name}.jpg",quality=78,type='jpeg')
        assert not errors,(name,errors)
        if sizes: issues.append([name,sizes])
    issues=[]
    if p.evaluate("prefs.music||prefs.voice"):
        tap("sound");tap("mute");tap("close")
    check('office',True)
    for k in JOURNEY:
        tap("zone "+ZONE[k])
        tap("select "+k)
        check(k+'-dossier',k=='court')
        tap("open "+k)
        tap("reset")
        tap("restart")
        check(k+'-start',k=='court')
        tap("tab search")
        places=p.evaluate("game.places.map(p=>p.items)")
        for i,keys in enumerate(places):
            tap("place "+str(i))
            check(k+'-'+str(i),width==390 or k in ('ferry','court','photo'))
            for key in keys:
                button=p.locator(f'[data-do="inspect {key}"]')
                button.scroll_into_view_if_needed()
                dims=button.evaluate("""b=>{
                  const r=b.getBoundingClientRect(),s=b.parentElement.getBoundingClientRect();
                  return [r.width,r.height,Math.min(s.right,r.right)-Math.max(r.left,s.left),Math.min(s.bottom,r.bottom)-Math.max(r.top,s.top)].map(v=>Math.round(v));
                }""")
                assert min(dims[:2])>=44,(k,key,dims)
                tap("inspect "+key)
                check(k+'-'+key)
                tap("zoom")
                assert p.locator('dialog[open] .item.large').count()==1
                check(k+'-'+key+'-zoom',key in ('albums','ticket','photo','badge'))
                tap("close")
                records.append([k,key,*dims])
        assert p.evaluate("s.found.length===Object.keys(game.items).length")
        tap("home")
        p.wait_for_function("!game && !location.hash")
        assert p.evaluate("completed()===23 && ids.every(unlocked)")
    payload=dict(width=width,height=height,records=records,issues=issues)
    (out/f"{width}.json").write_text(json.dumps(payload,indent=2))
    print(width,height,len(records),'targets',"min actual clipped width/height",min(r[4] for r in records),min(r[5] for r in records),len(issues),"overflow issues",flush=True)
    return len(issues)

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("storage_state")
    parser.add_argument("--url",default="http://127.0.0.1:3123/")
    parser.add_argument("--out",type=Path,default=Path("layout"))
    parser.add_argument("--sizes",nargs='+',default=['320x568','390x844','430x932','768x1024','844x390'])
    opts=parser.parse_args()
    opts.out.mkdir(parents=True,exist_ok=True)
    count=0
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
        for size in opts.sizes:
            w,h=map(int,size.split('x'))
            c=b.new_context(viewport=dict(width=w,height=h),storage_state=opts.storage_state,
                locale="zh-HK",has_touch=True,is_mobile=True,user_agent=pw.devices["Pixel 5"]["user_agent"])
            p=c.new_page()
            try: count+=verify(p,w,h,opts.out,opts.url)
            except Exception:
                p.screenshot(path=opts.out/f"{w}-failure.jpg")
                raise
            finally: c.close()
        b.close()
    assert count==0,count
    print("PASS",*opts.sizes)
