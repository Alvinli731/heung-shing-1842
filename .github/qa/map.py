"""Exercise the four actual land areas, chapter, card list and locked previews.
Derive a two-case profile entirely from the output of the clean UI run.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,sys
from urllib.parse import urlsplit
src=json.loads(Path(sys.argv[1]).read_text())
url=os.environ['GAME_URL']
assert src['origins'][0]['origin']==urlsplit(url).scheme+'://'+urlsplit(url).netloc
out=Path('map')
out.mkdir(exist_ok=True)
def profile():
 d=json.loads(json.dumps(src))
 store=d['origins'][0]['localStorage']
 store[:]=[v for v in store if v['name'] in ['hc-office','hc-regions-v1','hc-office-v1-school','hc-office-v1-quick']]
 for q in store:
  if q['name']=='hc-regions-v1':q['value']=json.dumps(['rookie','kowloon','island'])
 return d
def capture(w,h,scale=100,simulate=False):
 ctx=b.new_context(storage_state=profile(),viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=w<1000,locale='zh-HK',device_scale_factor=1)
 p=ctx.new_page()
 p.set_default_timeout(8500)
 fails=[]
 p.on('pageerror',lambda e:fails.append(str(e)))
 name=f'{w}-{scale}'
 if simulate:
  # Substitute specific non-zero inset values for the env() calls in this context only.
  def safe(route):
   r=route.fetch()
   text=r.text()
   for edge,value in [('top',44),('left',47),('right',47),('bottom',34)]:
    token='env(safe-area-inset-'+edge+',0px)'
    assert token in text
    text=text.replace(token,str(value)+'px')
   route.fulfill(response=r,body=text)
  p.route('**/districts.css*',safe)
 assert p.goto(url).ok
 p.evaluate('document.fonts.ready')
 if scale!=100:p.add_style_tag(content='html {font-size:'+str(scale)+'%}')
 assert p.evaluate('completed()===2 && ids.length===23 && progress(regionById.rookie)===1 && progress(regionById.kowloon)===1')
 assert p.locator('.atlas .land').count()==4 and p.locator('.atlas [data-region=rookie]').count()==0
 assert '入門委託' in p.locator('.practice').inner_text() and '新手' not in p.content()
 assert p.evaluate("""()=>['north','kowloon'].every(k=>{
   const [x,y]=mapLabels[k],path=document.querySelector('.land[data-region="'+k+'"] .shore')
   return path.isPointInFill(new DOMPoint(x,y))
 }) && mapLabels.north[1]<mapLabels.kowloon[1] && mapLabels.kowloon[1]<mapLabels.island[1]""")
 def hit(loc):
  if w<1000: loc.tap()
  else:loc.click()
 def btn(k):return p.locator('[data-do="'+k+'"]').first
 def check(z):
  assert p.evaluate("""k=>{
   let group=[...document.querySelectorAll('[data-region="'+k+'"]')]
   let selectedEls=document.querySelectorAll('[data-region][aria-pressed=true]')
   const state=zoneState(regionById[k])
   return selected===k && group.length===(k==='rookie'?1:2) && selectedEls.length===group.length &&
    group.every(el=>el.getAttribute('aria-pressed')==='true' && el.dataset.state===state) &&
    document.querySelector('.district').dataset.state===state &&
    document.querySelector('#zone-title').innerText.includes(regionById[k].heading) &&
    JSON.stringify([...document.querySelectorAll('.district .list button')].map(e=>e.dataset.do.split(' ')[1]))===JSON.stringify(regionById[k].files)
  }""",z),z
  bad=p.evaluate("""()=>[document.documentElement,...document.querySelectorAll('.locality,.sectionhead,.practice,.zonehead,.atlas,.map-key,.district,.filecopy,.list button')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>[x.className,x.scrollWidth,x.clientWidth])""")
  assert not bad,(name,z,bad)
 for z in ('kowloon','island','isles','north'):
  hit(p.locator('.land[data-region='+z+'] .map-name text'));check(z)
 assert '港島再破 1 宗' in p.locator('.zonehead').inner_text()
 p.locator('.work').screenshot(path=out/(name+'-locked.jpg'),quality=90)
 if simulate:assert p.locator('header').evaluate('x=>getComputedStyle(x).paddingTop')=='44px'
 hit(btn('select light'));assert btn('open light').is_disabled();hit(btn('close'))
 hit(btn('prerequisite island'));check('island')
 for z in ('north','kowloon','isles','island','rookie'):hit(btn('zone '+z));check(z)
 if scale==100:
  # Direct physical taps on land, away from text. Use the SVG's actual projected coordinates.
  for z,x,y in [('north',405,287),('isles',282,502),('kowloon',664,433),('island',569,555)]:
   p.locator('.atlas').scroll_into_view_if_needed()
   loc=p.locator('.harbour').bounding_box()
   px=loc['x']+loc['width']*x/1000
   py=loc['y']+loc['height']*y/750
   node=p.evaluate('([x,y])=>document.elementFromPoint(x,y)?.closest(".land")?.dataset.region',[px,py])
   assert node==z,(name,z,node)
   if w<1000:p.touchscreen.tap(px,py)
   else:p.mouse.click(px,py)
   check(z)
  p.locator('.land[data-region=kowloon]').press('Enter');check('kowloon')
  p.screenshot(path=out/(name+'-open.jpg'),full_page=True,quality=88)
  hit(btn('zone rookie'));hit(btn('select court'));hit(btn('open court'))
  p.wait_for_function('id==="court"&&game.title===cases.court.title')
  hit(btn('home'));p.wait_for_selector('.atlas')
  p.reload();assert p.evaluate('completed()===2&&read("court").started')
 assert not fails,fails
 print('PASS',name,'real map/card/locked CTA', 'safe-area simulation' if simulate else '',flush=True)
 ctx.close()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(390,844),(320,568),(430,932),(1366,900)]:capture(w,h)
 for w,h,scale in [(320,568,150),(390,844,200),(844,390,125)]:capture(w,h,scale,w==844)
 c=b.new_context(storage_state=src,viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p=c.new_page();p.goto(url)
 assert p.locator('.region-card[data-state=complete]').count()==5 and p.locator('.land[data-state=complete]').count()==4
 p.locator('[data-do="zone rookie"]').tap()
 assert '入門章' in p.locator('.practice').inner_text() and '入門章' in p.locator('.zonehead').inner_text()
 p.locator('[data-do="zone island"]').tap()
 p.locator('.work').screenshot(path=out/'complete.jpg',quality=92)
 print('PASS completed areas',flush=True)
 b.close()
