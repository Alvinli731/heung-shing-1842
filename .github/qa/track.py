import acceptance as a
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
folder=Path('track')
folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 profile=json.load(open('example23.json'));profile['origins'][0]['origin']=a.origin
 for width in [390,320,1366]:
  ctx=a.setup(width,profile);p=a.p;p.set_default_timeout(12000);a.go()
  a.start('kowloon','press')
  for op in ['reset','restart','tab search','place 1','inspect route']:a.click(op)
  el=p.locator('dialog .paper-run').first
  assert el.is_visible()
  for i in range(13):
   if i:el.locator('button').last.click()
   assert el.get_attribute('data-frame')==str(i)
   box=el.locator('svg').bounding_box();assert box['width']>220 and abs(box['height']/box['width']-138/280)<.01,box
   assert el.evaluate('e=>e.scrollWidth<=e.clientWidth && modal.scrollWidth<=modal.clientWidth+1')
   if width==390:el.screenshot(path=folder/('%02d.png'%i))
  assert el.locator('button').last.is_disabled()
  for i in range(12):el.locator('button').first.click()
  assert el.get_attribute('data-frame')=='0' and el.locator('button').first.is_disabled()
  if width==390:
   for key,item in [('school','splice'),('ferry','callFrame')]:
    p.evaluate("""([k,item])=>{modal.close();id=k;game=cases[k];s=structuredClone(read(id));show('翻查',k==='school'?detail(item,true):dialogue(challenge('eye')),'evidence')}""",[key,item])
    p.locator('dialog .art-window').last.screenshot(path=folder/(key+'.png'))
  assert not a.errors,a.errors
  print('PASS',width,'13 forward & rewind')
  ctx.close()
