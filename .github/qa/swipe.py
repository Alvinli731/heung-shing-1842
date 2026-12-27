"""Real hit testing with synthetic Chromium touch events, isolated completed fixture."""
import acceptance as a
from playwright.sync_api import sync_playwright
import json
profile=json.loads((a.root/'example23.json').read_text())
profile['origins'][0]['origin']=a.origin
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,zone,key,item in [(320,'kowloon','stage','sample'),(390,'island','market','legend'),(430,'north','broth','uniform')]:
  ctx=a.setup(width,profile);p=a.p;tap=a.click;p.set_default_timeout(15000);a.go()
  tap('zone '+zone);tap('select '+key)
  p.locator('dialog .vignette img').evaluate('e=>e.decode()')
  a.snap('cover-'+key)
  tap('open '+key);tap('reset');tap('restart');tap('tab search')
  tap('hint')
  assert a.ev("modal.innerText.includes(game.places[0].name)&&s.lamp&&s.hints===1")
  a.snap('hint-'+key);tap('close')
  tap('inspect '+item);tap('zoom')
  box=p.locator('dialog .can-pan .art-window')
  box.evaluate("b=>b.scrollIntoView({block:'center'})")
  rect=box.bounding_box();x=rect['x']+rect['width']*.83;y=rect['y']+rect['height']/2
  session=ctx.new_cdp_session(p)
  for i in range(10):
   session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[dict(x=x-i*rect['width']*.072,y=y)]))
  session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
  p.wait_for_function("document.querySelector('dialog .art-window').scrollLeft>10")
  a.snap('panned-'+key);tap('zoom')
  assert a.ev("modal.querySelector('.art-window').scrollLeft===0 && modal.scrollWidth<=modal.clientWidth+1")
  assert not a.errors
  print('PASS',width,key,'cover, hint, native swipe, restored')
  ctx.close()
