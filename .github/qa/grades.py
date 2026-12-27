"""Extra mobile runs. Start in a 15-win profile, choose new half-star cases, compare grade and failures."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import acceptance as a
import json
profile=json.loads(Path('example15.json').read_text())
profile['origins'][0]['origin']=a.origin
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,key,expected in [(320,'stage','B'),(390,'market','A'),(430,'reef','C')]:
  ctx=a.setup(width,profile);a.go()
  p=a.p;tap=a.click
  tap('files');p.select_option('#by-stars','2.5');tap('file '+key);tap('open '+key)
  c=a.ev('game')
  if expected in ('A','C'):
   tap('hint')
   assert '可得 A 級' in p.locator('dialog').inner_text()
   tap('close')
  tap('tab search')
  for i in reversed(range(len(c['places']))):
   tap('place '+str(i))
   for k in reversed(c['places'][i]['items']):
    tap('inspect '+k)
    dialog=p.locator('dialog')
    for line in c['items'][k]['body'].splitlines():
     assert line in dialog.text_content(),line
    if k=='record':
     assert '正面外露嘅紅絨托' in dialog.text_content()
     a.snap('stage-red')
    tap('close')
  tap('tab room')
  for ch in c['challenges']:
   tap('who '+str(a.ev("speaker('"+ch['line']+"')")));tap('ask '+ch['line'])
   for name in ch.get('alternatives',[ch['pair']])[0]:tap('pair '+name)
   tap('challenge');tap('close')
  tap('tab report')
  assert ('可得 '+('S' if expected=='B' else 'A')+' 級') in p.locator('.grade-preview').inner_text()
  for i,_ in enumerate(c['events']):tap(f'order {i}')
  for name in c['proof']:tap('proof '+name)
  if expected!='A':
   tap('suspect '+str((c['culprit']+2)%3))
   tap('submit');assert a.ev("s.tab==='fail'")
   tap('retry');assert a.ev('s.order.length===game.events.length && s.proof.length===2')
  tap('suspect '+str(c['culprit']))
  assert '可得 '+expected+' 級' in p.locator('.grade-preview').inner_text()
  a.snap(f'grade-{width}',True)
  tap('submit');tap('skip')
  assert a.ev("s.record.score")==expected and a.ev("completed()")==16
  assert not a.errors,a.errors
  print('PASS',width,key,'reverse search + transcripts + grade',expected,'16/23')
  ctx.close()
 a.browser.close()
