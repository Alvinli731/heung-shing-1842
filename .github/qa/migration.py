"""Replay a 15-case achievement profile and a subset, preserving storage keys."""
import acceptance as a
from pathlib import Path
import json
from fifteen import ZONES
from playwright.sync_api import sync_playwright
source=json.loads(Path('example15.json').read_text())
source['origins'][0]['origin']=a.origin
assert not source['cookies']
old={v['name']:v['value'] for v in source['origins'][0]['localStorage'] if v['name'].startswith('hc-office-v1-')}
assert len(old)==15
def check(width):
 ctx=a.setup(width,source)
 a.go()
 p=a.p;click=a.click
 assert a.ev("completed()===15 && ids.length===23 && ids.every(unlocked)")
 assert a.ev('regions.map(r=>r.files)')==list(ZONES.values())
 assert a.ev('regions.map(r=>r.target)')[:4]==[4,1,1,2]
 assert a.ev("ids.filter(k=>world[k].props).every(k=>!read(k).started)")
 click('files')
 for n,count in [('1',8),('2',6),('2.5',3),('3',3),('4',2),('5',1)]:
  p.select_option('#by-stars',n)
  assert p.locator('#allfiles button').count()==count
  if n=='2.5':
   assert p.locator('#allfiles .rating .half-star').count()==3
   assert all('2.5 星' in x for x in p.locator('#allfiles .rating').all_inner_texts())
   a.snap(f'half-{width}')
  assert a.ev("""()=>['dialog[open]','#allfiles','.filecopy','.rating'].every(q=>[...document.querySelectorAll(q)].every(t=>t.scrollWidth<=t.clientWidth+1))"""),(n,width)
 click('close')
 for zone in ['kowloon','island','north','isles']:
  p.locator('.land[data-region='+zone+'] text').tap()
  assert a.ev('selected')==zone
  assert p.locator('.district .list button').count()==len(ZONES[zone])
  assert not p.locator('.district [disabled]').count()
  if zone=='kowloon':a.snap(f'new-list-{width}',True)
 click('select reef');click('open reef')
 click('tab search');click('place 1');click('inspect copies');click('close')
 a.snap('scene-'+str(width),True)
 p.reload()
 assert a.ev("s.found.join()==='copies'&&s.place===1&&id==='reef'")
 a.back()
 assert p.evaluate("o=>Object.entries(o).every(([k,v])=>localStorage[k]===v)",old)
 a.start('north','light')
 assert a.ev("s.tab==='end'&&s.record.grade==='C'&&s.memo==='筆記 light'")
 a.back()
 assert not a.errors,a.errors
 print('PASS',width,'15 saves retained, map, 8/6/3/3/2/1 star filters, half stars visible, resume new/old')
 ctx.close()
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for size in [320,390,430]:check(size)
 data=source['origins'][0]['localStorage']
 data[:]=[x for x in data if x['name'] in ('hc-office','hc-office-v1-quick','hc-office-v1-school','hc-regions-v1')]
 for x in data:
  if x['name']=='hc-regions-v1':x['value']=json.dumps(['rookie','kowloon','island'])
 ctx=a.setup(390,source);a.go()
 assert a.ev("completed()===2&&unlocked('press')&&unlocked('market')&&!unlocked('pitch')&&!unlocked('reef')")
 a.start('island','market')
 a.click('tab search');a.click('inspect sale');a.click('close')
 a.back();a.p.reload()
 assert a.ev("completed()===2&&!unlocked('pitch')&&read('market').found.join()==='sale'")
 print('PASS partial 2/15 → 2/23, old permissions and records retained, still gated until win')
 ctx.close();a.browser.close()
