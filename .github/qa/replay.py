"""Check the album thumbnails and replay all frames after crop refinements.
Usage: python replay.py phone/clean/completed-state.json
"""
from pathlib import Path
import argparse,json
from playwright.sync_api import sync_playwright
from fifteen import JOURNEY, ZONE
def run(p,url):
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(9000)
    p.goto(url)
    assert p.evaluate("completed()===23 && ids.every(unlocked)")
    def tap(key):
        sel='dialog[open] ' if key.startswith(('open ','close')) else ''
        p.locator(f'{sel}[data-do="{key}"]:visible').first.tap()
    def check(sel):
        result=p.locator(sel+' .crop .picture').evaluate_all("""els=>els.map(el=>{
           const width=parseFloat(el.style.width),left=-parseFloat(el.style.left)*100/width,top=-parseFloat(el.style.top)*100/width,span=10000/width;
           const bg=el.style.backgroundImage;
           const bad=!bg||!Number.isFinite(left+top+span)||span<=0||left<0||top<0||Math.max(left,top)+span>100.001||el.getBoundingClientRect().width<=0;
           return {left,top,span,bg,bad}
        })""")
        assert not errors,errors
        assert not any(entry['bad'] for entry in result),(sel,result)
        return result
    data={}
    for k in JOURNEY:
        tap('zone '+ZONE[k])
        tap('select '+k)
        tap('open '+k)
        tap('notes')
        thumbnails=check('dialog[open] .entry')
        assert len(thumbnails)==p.evaluate("Object.keys(game.items).length"),(k,thumbnails)
        tap('close')
        tap('rerun')
        frames=[]
        for i in range(p.evaluate("game.reveal.length")):
            tap("frame")
            shot=check('.strip')
            assert len(shot)==1
            frames+=shot
            if p.evaluate('!!game.visual?.props'):
                art=p.locator('.strip .panel-art > svg')
                assert art.count()==1
                box=art.bounding_box()
                assert box['width']>230 and abs(box['height']/box['width']-138/280)<0.01,(k,i,box)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            if k in ('school','cinema','estate','light','ferry','press','market','tram','stage','kiln','reef','pitch','broth'):
                p.screenshot(path=f"replay/{k}-{i}.jpg",quality=75,type='jpeg')
        tap('frame')
        tap('home')
        p.wait_for_function("!game && !location.hash")
        data[k]={'records':thumbnails,'frames':frames}
        print(k,len(thumbnails),len(frames),'PASS',flush=True)
    records=sum(len(x['records']) for x in data.values())
    assert records==110
    frames=sum(len(x['frames']) for x in data.values())
    assert frames==p.evaluate('ids.reduce((n,k)=>n+world[k].frames.length,0)')
    assert p.evaluate("completed()===23 && ids.every(k=>read(k).record.wins===1)")
    Path("replay/results.json").write_text(json.dumps(data,ensure_ascii=False,indent=2))
    print(f'PASS {records} thumbnails + {frames} replay frames, no duplicate wins')
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('storage_state')
    parser.add_argument('--url',default='http://127.0.0.1:3123/')
    opts=parser.parse_args()
    Path('replay').mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=['--no-sandbox','--disable-dev-shm-usage'])
        c=b.new_context(storage_state=opts.storage_state,viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='zh-HK')
        run(c.new_page(),opts.url)
        b.close()
