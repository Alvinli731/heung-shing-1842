"""23-case browser acceptance test. No state injection, force-clicks or network mocking.

Examples: python fifteen.py --both --width 390 --height 844 --out phone
          python fifteen.py --desktop --both --width 1366 --height 900 --out desktop
Each journey has a new, unsigned Chromium context. Answers are a read-only test
oracle from the loaded author scripts. Results and screenshots contain spoilers.
"""
import argparse
from itertools import combinations
import json
from pathlib import Path
import time
from playwright.sync_api import expect, sync_playwright

JOURNEY = "court bus quick photo press tram pitch estate reef kiln stage market broth school tea light ferry buns laundry bloom kite tape cinema".split()
ZONES = {
    'rookie': "quick buns bus bloom photo laundry court kite".split(),
    'kowloon': ["tape","school","press","stage"],
    'island': ["tea","market","tram"],
    'north': ["cinema","estate","light","pitch","broth"],
    'isles': ["ferry","reef","kiln"],
}
GATES = dict(rookie=4,kowloon=1,island=1,north=2,isles=2)
ZONE = {k:z for z,ks in ZONES.items() for k in ks}

def journey(p, url, clean, out, desktop):
    stage = "clean" if clean else "retry"
    out = out / stage
    out.mkdir(exist_ok=True, parents=True)
    errors, rows, touched = [], [], []
    steps = 0
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(f"{r.status} {r.url}")
         if r.status >= 400 and r.request.resource_type in ("image","media","stylesheet","script") else None)
    p.set_default_timeout(9000)
    p.set_default_navigation_timeout(30000)
    dialog = p.locator("dialog[open]")
    def say(*a):
        print(stage,*a,flush=True)
    def action(name):
        if name in ('close','role','challenge','compare','sample','mute') or name.split()[0] in ('journal','pair','link','open','role','look'):
            return dialog.locator(f'[data-do="{name}"]:visible').first
        return p.locator(f'[data-do="{name}"]:visible').first
    def press_at(target):
        nonlocal steps
        if desktop: target.click()
        else: target.tap()
        steps += 1
    def tap(name):
        touched.append(name)
        press_at(action(name))
    def check(label, snap=False):
        assert not errors, (label, errors)
        failed=p.evaluate("""() => {
         let bad=[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .fac, .sceneart, .comic, .witnesses, .people, .progress')]
          .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1 && getComputedStyle(e).overflowX!=='hidden')
          .map(e=>[e.tagName,e.className,e.scrollWidth,e.clientWidth]);
         if(/undefined|NaN|\\[object Object\\]/.test(document.body.innerText))bad.push('Unresolved value');
         return bad;
        }""")
        assert not failed,(label,p.url,failed)
        if snap:
            p.evaluate("document.fonts.ready.then(()=>true)")
            p.screenshot(path=out / (label+".jpg"), type="jpeg",quality=81,full_page=not dialog.count())
    def close():
        tap("close")
        expect(dialog).to_have_count(0)
    def open_case(k):
        tap("zone "+ZONE[k])
        tap("select "+k)
        expect(dialog).to_be_visible()
        tap("open "+k)
        p.wait_for_function("k=>id===k && !!game && !!s", arg=k)
    def home():
        tap("home")
        p.wait_for_function("()=> !game && !location.hash && !introStep")
    def state():
        return p.evaluate("""()=>({tab:s.tab,found:s.found,doors:s.doors,done:s.done,log:s.log,order:s.order,
            choice:s.choice,suspect:s.suspect,proof:s.proof,hints:s.hints,pins:s.pins,memo:s.memo})""")
    def tab(name):
        p.wait_for_function("t=>s.tab===t",arg=name)
    def expect_progress(n):
        done = set(JOURNEY[:n])
        opened = set()
        for z,ks in ZONES.items():
            opened.add(z)
            if len(done.intersection(ks))<GATES[z]: break
        assert set(p.evaluate("ids.filter(isDone)"))==done, n
        assert p.evaluate("completed()")==n,n
        assert set(p.evaluate("ids.filter(unlocked)"))=={k for k,z in ZONE.items() if z in opened},(n,opened,p.evaluate("ids.filter(unlocked)"))
        if not p.evaluate("!!game || !!introStep"):
            visible=p.evaluate("""() => Object.fromEntries([...document.querySelectorAll('.area-browser [data-do^="zone "]')].map(el=>[el.dataset.do.split(" ")[1], [el.querySelector('b').textContent,el.getAttribute('aria-label').includes('待解鎖')]]))""")
            assert visible=={z:[str(len(done.intersection(ks)))+"/"+str(len(ks)),z not in opened] for z,ks in ZONES.items()},(n,visible)
        return list(z for z in ZONES if z in opened)
    def retry(label,what):
        before=state()
        tap("submit")
        tab("fail")
        expect(action("retry")).to_be_visible()
        check(k+"-failed-"+label,k in ("quick","tape") and label=="proof")
        rejected = p.locator("main").inner_text()
        assert what and what in rejected and "評級 D" in rejected,(label,what,rejected)
        if label=="proof": assert "人揀啱咗" in rejected
        tap("retry")
        tab("report")
        assert state()==before,(k,label,state(),before)
        rejected_tests.append(label)
    def levels():
        return [int(p.locator('#'+x+'Level').input_value()) for x in ('voice','music')]

    response = p.goto(url)
    assert response.ok,(response.status,response.url)
    expect(action("choose-intro m")).to_be_visible()
    expect_progress(0)
    assert p.evaluate("regionById.rookie.files[6]")==JOURNEY[0]
    assert len(set(JOURNEY))==len(JOURNEY)==len(ZONE)==23
    check("choose", True)
    tap("choose-intro "+("f" if clean else "m"))
    check("commission",not clean)
    if not clean:
        p.reload()
        expect(action("accept-intro")).to_be_visible()
        tap("back-intro")
        tap("choose-intro m")
    tap("skip-intro")
    expect(action("zone rookie")).to_be_visible()
    expect_progress(0)
    check("office", True)
    tap("zone north")
    tap("select light")
    assert action("open light").is_disabled()
    check("locked",not clean)
    close()
    p.goto(url+"#light")
    p.wait_for_function("()=> !game && !location.hash && !introStep")
    tap("sound")
    voice, music=[p.locator('#'+x+'Level') for x in ('voice','music')]
    music.press('End')
    voice.press('Home')
    assert levels()==[0,100]
    voice.press('End')
    music.press('Home')
    assert levels()==[100,0]
    music.press('End')
    tap('mute')
    assert levels()==[0,0]
    if not clean:
        tap('mute')
        assert levels()==[100,100]
    chosen=levels()
    close()
    p.reload()
    tap("sound")
    assert levels()==chosen, (chosen, levels())
    close()
    say("PASS prologue, gate, URL guard, independent volumes + mute + persistence")

    for n,k in enumerate(JOURNEY):
        started=time.monotonic()
        start_steps=steps
        profile=expect_progress(n)
        role="mf"[(n+int(clean))%2]
        tap("change-role")
        tap("role "+role)
        open_case(k)
        data=p.evaluate("""() => ({items:Object.keys(game.items),places:game.places,
            challenges:game.challenges,events:game.events,culprit:game.culprit,proof:game.proof,
            title:game.title,wrong:game.wrong,gaps:game.gaps,orderHint:game.orderHint,
            people:game.people,choice:game.choice,stars:world[id].stars,
            minutes:world[id].duration||minutes[world[id].stars],frames:game.reveal})""")
        assert not state()['found'] and not state()['done'],(k,state())
        assert p.evaluate("s.tab==='start' && game.people.length===3 && prefs.role===" + repr(role))
        faces=p.locator('.witnesses .face').evaluate_all('''els=>els.map(e=>[
            e.style.backgroundImage,e.style.backgroundPosition, e.getAttribute('style').includes("NaN")])''')
        assert len(faces)==3 and len(set(t[1] for t in faces))==3 and not any(t[2] for t in faces),(k,faces)
        if k in ('tape','quick'): assert all('more.webp' in t[0] and t[1].endswith(' 0%') for t in faces),faces
        if k=="tape" and not clean:
            p.wait_for_function("voice.currentTime>0 && !theme.paused && theme.currentTime>0")
            tap('stop')
            assert p.evaluate("voice.paused")
        if clean:
            assert p.evaluate("voice.paused && theme.paused")
        check(k+"-start",not clean)
        tap("tab search")
        if not clean:
            tap("tab report")
            assert not action("submit").count()
            tap("tab search")
        hotspots=[]
        for i,place in enumerate(data['places']):
            tap(f"place {i}")
            assert not p.locator('main [data-do^="ask "]').count()
            assert p.locator('.hit').count()==len(place['items'])
            assert p.locator('.hit.light').count()==(len(place['items']) if data['stars']<=3 else 0)
            check(k+f"-search-{i}",not clean)
            for j,key in enumerate(place["items"]):
                hit=action("inspect "+key)
                size = hit.bounding_box()
                assert size and min(size['height'],size['width'])>=43.5, (k,key,size)
                hotspots.append(key)
                tap("inspect "+key)
                expect(dialog).to_be_visible()
                expect(dialog.locator('.fac')).to_be_visible()
                assert p.evaluate("k=>collected(k)",key),(k,key)
                check(k+"-"+key,not clean and not desktop)
                if not clean and j==0 and dialog.locator('[data-do^="zoom"]').count():
                    press_at(dialog.locator('[data-do^="zoom"]').first)
                    check(k+"-"+key+"-enlarged", k in ("tape","photo","quick","estate") and not desktop)
                if (k,key)==("light","spot") and not clean:
                    tap('sample')
                    p.wait_for_function("!voice.paused && voice.currentTime>0 && voice.src.includes('drum.mp3')")
                    press_at(dialog.locator('[data-do="stop"]').first)
                if (k,key)==("tea","cam"):
                    tap('compare')
                    assert dialog.locator('.flipped').count()
                    tap('compare')
                close()
                if not clean and not j:
                    partial=state()
                    tap("inspect "+key)
                    close()
                    assert state()==partial
                    if i==0:
                        p.reload()
                        assert state()==partial
        assert set(data["items"])==set(state()["found"]),(k,state(),data['items'])
        if n==0 and not clean:
            partial=state()
            home()
            open_case("buns")
            assert not state()['found']
            home()
            open_case(k)
            assert state()==partial
        tap("tab room")
        if not clean:
            tap("hint")
            check(k+"-hint",k=="tape")
            close()
            assert state()['hints']==1
            tap("tab report")
            assert not action("submit").count()
            tap("tab room")
        wrong_tries,correct_tries=[],[]
        for j,ch in enumerate(data["challenges"]):
            who=p.evaluate("ref=>speaker(ref)",ch["line"])
            tap(f"who {who}")
            tap("ask "+ch["line"])
            count=len(ch["pair"])
            assert count==p.evaluate("needed(question)")
            assert '0 / '+str(count) in action("challenge").inner_text()
            assert ch['guide'] in dialog.inner_text()
            if not clean:
                forbidden = [set(pair) for o in data["challenges"] if o["line"]==ch["line"]
                             for pair in [o["pair"],*o.get("alternatives",[])]]
                wrong=next(pair for pair in combinations(state()["found"],count) if set(pair) not in forbidden)
                tap("look "+wrong[0])
                check(k+"-peek",k=="court")
                tap("look "+wrong[0])
                for key in wrong: tap("pair "+key)
                tap("challenge")
                assert dialog.locator(".feedback").inner_text()==ch.get('near',{}).get(wrong[0],ch['gap'])
                assert action("challenge").is_disabled()
                for key in wrong: assert '呢句用過' in action('pair '+key).inner_text()
                assert state()['log'][-1]['reason']==ch.get('near',{}).get(wrong[0],ch['gap'])
                assert ch["id"] not in state()["done"] and state()["log"][-1]["success"] is None
                check(k+"-wrong-interview",k in ("court","light"))
                wrong_tries.append([ch["line"],*wrong])
                for key in wrong: tap("pair "+key)
            correct=ch["alternatives"][0] if clean and ch.get("alternatives") else ch["pair"]
            for index,key in enumerate(reversed(correct)):
                tap("pair "+key)
                assert action('challenge').is_disabled()==(index+1<count)
            tap("challenge")
            p.wait_for_function("c=>s.done.includes(c)",arg=ch["id"])
            assert state()["log"][-1]["success"]==ch["id"]
            correct_tries.append([ch['line'],*correct])
            check(k+"-reply",not clean and not j and k in ("quick","light","tape"))
            close()
        saved = state()
        p.reload()
        assert saved==state(),(k,saved,state())
        tap("notes")
        expect(dialog).to_be_visible()
        assert dialog.locator('.entry').count()==len(data["items"])
        check(k+"-notes",not clean and k in ("court","tape","light"))
        if not clean:
            tap("journal people")
            for i in range(3):
                tap("journal "+str(i))
                assert dialog.locator('.statement').count()==p.evaluate("i=>lines(i).length",i)
                for line in p.evaluate("i=>game.people[i].lines",i): assert line in dialog.text_content(),(k,i,line)
                check(k+"-board"+str(i),k=="light" and i==2)
            tap("link 2:"+state()["found"][0])
            tap("journal log")
            dialog.locator("textarea").fill("筆記 "+k)
            assert state()["memo"]=="筆記 "+k
        close()
        saved=state()
        home()
        open_case(k)
        assert saved==state(),(k,saved,state())
        tap("tab report")
        sequence=list(range(len(data["events"])))
        proof=data["proof"]
        culprit=data["culprit"]
        rejected_tests=[]
        if not clean:
            tap("submit")
            expect(p.locator("main .feedback")).not_to_be_empty()
            assert p.evaluate("s.failed") == 0
        if k=="tape":
            assert data['choice']['answer']==24
            tap("choice 24")
        if sequence:
            for i in (sequence if clean else [1,0,*sequence[2:]]): tap(f"order {i}")
        tap(f"suspect {culprit}")
        for key in proof: tap("proof "+key)
        check(k+"-report",not clean and k in ("court","quick","tape","light"))
        if not clean:
            if sequence:
                retry("order",data['orderHint'])
                tap("clear")
                for i in sequence: tap(f"order {i}")
            false=(culprit+1)%3
            tap(f"suspect {false}")
            retry("suspect",data["wrong"][false])
            tap(f"suspect {culprit}")
            if k=="tape":
                tap("choice 17")
                retry("locker",data["choice"]["hint"])
                tap("choice 24")
            decoy=next(key for key in data["items"] if key not in proof)
            tap("proof "+proof[1])
            tap("proof "+decoy)
            retry("proof",data['gaps'][proof[1]])
            tap("proof "+decoy)
            tap("proof "+proof[1])
        tap("submit")
        tab("end")
        p.wait_for_function("document.querySelector('.comic img')?.naturalWidth>800 && theme.paused")
        assert p.evaluate("s.record.role") == role
        assert p.evaluate("s.record.score")==("S" if clean else "C")
        assert p.evaluate("s.failed")==len(rejected_tests)
        if k in ("court","tape"):
            p.wait_for_timeout(700)
            check(k+"-accuse",True)
        if clean: tap("skip")
        else:
            for at,frame in enumerate(data['frames']):
                tap("frame")
                assert p.locator(".strip h2").inner_text()==frame[0]
                check(k+"-frame"+str(at), k in ("tape","quick","court","estate") and at==0)
            tap("frame")
        if k=="school": tap("ending "+str(int(clean)))
        assert p.locator(".solution section").count()==len(data['frames'])
        expect(action("home")).to_be_visible()
        check(k+"-end",not clean)
        home()
        opened=expect_progress(n+1)
        row=dict(id=k,name=data["title"],role=role,items=data["items"],hotspots=hotspots,
            questions=correct_tries,wrongPair=wrong_tries,retried=rejected_tests,frames=len(data["frames"]),
            minutes=data["minutes"],record=p.evaluate("k=>read(k).record",k),
            unlocked=[z for z in opened if z not in profile],steps=steps-start_steps,
            automatedSeconds=round(time.monotonic()-started,2))
        rows.append(row)
        (out/"results.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2))
        say(k,"PASS",role,row['record']['score'],len(hotspots),"targets",len(correct_tries),"questions",row['retried'],row['automatedSeconds'])
    p.reload()
    expect(action("zone rookie")).to_be_visible()
    check("finished",True)
    expect_progress(len(JOURNEY))
    assert p.evaluate("ids.every(k=>read(k).record.wins===1)")
    if not clean:
        assert p.evaluate("ids.every(k=>read(k).memo==='筆記 '+k && read(k).pins[2][0]===read(k).found[0])")
    p.context.storage_state(path=out/"completed-state.json")
    open_case("tape")
    tap("reset")
    tap("restart")
    assert not state()["found"] and p.evaluate("read('school').tab==='end' && read('ferry').tab==='end' && s.record.wins===1")
    expect_progress(len(JOURNEY))
    assert not errors,errors
    say("PASS 23 cases",steps,"real UI actions, separate saves and replay, no page or HTTP resource errors")

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url",default="http://127.0.0.1:3123/")
    parser.add_argument("--out",type=Path,default=Path("phone"))
    parser.add_argument("--width",type=int,default=390)
    parser.add_argument("--height",type=int,default=844)
    parser.add_argument("--desktop",action="store_true")
    parser.add_argument("--clean",action="store_true")
    parser.add_argument("--both",action="store_true")
    args=parser.parse_args()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
        for clean in ([True,False] if args.both else [args.clean]):
            opts={} if args.desktop else dict(has_touch=True,is_mobile=True,user_agent=pw.devices["Pixel 5"]["user_agent"])
            ctx=b.new_context(viewport=dict(width=args.width,height=args.height),locale="zh-HK",**opts)
            assert not ctx.cookies()
            p=ctx.new_page()
            print(b.version,p.viewport_size,"desktop" if args.desktop else "touch",flush=True)
            try:
                journey(p,args.url,clean,args.out,args.desktop)
            except Exception:
                print("Stopped",p.url,p.locator("body").inner_text()[-900:],flush=True)
                p.screenshot(path=args.out/"failure.jpg",full_page=True)
                raise
            finally:
                ctx.close()
        b.close()
