"""Render contact sheets from actual case components plus narrow mobile inspection."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
url,dest=sys.argv[1:3]
dest=Path(dest);dest.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 p.goto(url,wait_until='networkidle')
 p.evaluate("id='press';game=cases[id];s=fresh()")
 for k in ['ticket','ink','route','seats']:
  p.evaluate("k=>show(game.items[k].title,detail(k,true),'evidence')",k)
  p.wait_for_timeout(140)
  p.locator('dialog .fac').screenshot(path=dest/(k+'.png'))
  p.locator('dialog .zoom').tap()
  p.locator('.art-window').evaluate('e=>e.scrollLeft=0')
  p.locator('dialog .fac').screenshot(path=dest/(k+'-L.png'))
  p.locator('.art-window').evaluate('e=>e.scrollLeft=e.scrollWidth')
  p.locator('dialog .fac').screenshot(path=dest/(k+'-R.png'))
  p.evaluate('modal.close()')
 p.set_viewport_size(dict(width=1090,height=960))
 p.add_style_tag(content="""body main{width:1080px;max-width:none;display:block;padding:4px}header{display:none}body main>section{display:grid;gap:5px;margin-bottom:5px}
 main .sceneart{margin:0}main .fac{margin:0}main h4{margin:0;font:15px/1.5 sans-serif;color:#f7cb82}
 main .strip{padding:0;margin:0} main .strip>section,main .strip .actions{display:none}
 main .reconstruction .panel-art{grid-template-columns:1fr;padding:30px 5px 3px}main .reconstruction .panel-art .crop{width:150px}
 main .strip .reconstruction{margin:0;min-height:0} 
 main .reconstruction>small{top:0;left:0;bottom:auto;font:13px/1.25 sans-serif}""")
 data=p.evaluate('''()=>Object.fromEntries(ids.map(k=>[k,{...cases[k],frames:world[k].frames,stars:world[k].stars}]))''')
 (dest/'data.json').write_text(json.dumps(data,ensure_ascii=False))
 for k in sys.argv[3:] or ['press']+[n for n in data if n!='press']:
  p.evaluate("""async key=>{
    id=key;game=cases[id];s=fresh();s.record={role:'m'};
    const wrap=(n,content)=>'<section style="grid-template-columns:repeat('+n+',minmax(0,1fr))">'+content+'</section>';
    main.innerHTML=wrap(game.places.length,game.places.map((p,i)=>'<div><h4>'+key+' '+p.name+'</h4><div class="sceneart">'+scenePicture(key,i)+'</div></div>').join(''))+
      wrap(3,Object.entries(game.items).map(([x,a])=>'<div><h4>'+x+' '+a.title+'</h4>'+exhibit(key,x)+'</div>').join(''))+
      wrap(Math.min(4,game.reveal.length),game.reveal.map((r,i)=>{s.step=i+1;return '<div><h4>'+r[0]+'</h4>'+reveal()+'</div>'}).join(''));
    await document.fonts.ready;
    await Promise.all([...main.querySelectorAll('.picture')].map(e=>{let i=new Image;i.src=getComputedStyle(e).backgroundImage.slice(5,-2);return i.decode()}))
  }""",k)
  p.locator('main').screenshot(path=dest/(k+'.jpg'),quality=91)
  print(k,len(data[k]['items']),len(data[k]['places']),len(data[k]['reveal']),flush=True)
 assert not errors,errors
