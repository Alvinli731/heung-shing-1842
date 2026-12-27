"""Isolated QA. No edits to running assets or personal browser data."""
import json, os, time, re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parent
out=root/'evidence'
out.mkdir(exist_ok=True)
url=os.getenv('GAME_URL','http://127.0.0.1:3123/')
origin=urlsplit(url).scheme+'://'+urlsplit(url).netloc
eight=json.loads((root/'example8.json').read_text())
eight['origins'][0]['origin']=origin
def setup(width=390,storage=None):
 global p,errors
 errors=[]
 ctx=browser.new_context(storage_state=storage,viewport=dict(width=width,height=844 if width>350 else 650),is_mobile=width<700,has_touch=width<700,reduced_motion='reduce')
 p=ctx.new_page()
 p.set_default_timeout(4500)
 p.on('pageerror', lambda e: (print(str(e),flush=True),errors.append(str(e))))
 p.on('response', lambda r: errors.append(str(r.url)) if r.status>=400 else None)
 return ctx
def snap(n,full=False):
 p.screenshot(path=out/(n+'.jpg'),full_page=full,quality=87)
def go():
 assert p.goto(url).ok
 p.wait_for_selector('main > *')
 assert not errors,errors
def ev(x):return p.evaluate(x)
def target(k):
 q=p.locator('dialog[open] [data-do="'+k+'"]')
 if not q.count():q=p.locator('[data-do="'+k+'"]')
 return q.first
def click(k):
 t=target(k)
 if p.viewport_size['width']<700:t.tap()
 else:t.click()
def intro():
 click("choose-intro f");click('skip-intro')
def back():
 click("home");p.wait_for_selector(".atlas")
def start(z,k):
 click('zone '+z);click('select '+k);click('open '+k)
def legacy():
 school=dict(tab='end',place=2,found=['video','clip','play','manual','voice','splice','key','score','reply'],done=['button','sound','alone','edit','motive'],proof=['manual','key'],order=[0,1,2,3],suspect=2,memo='試咪｜保留筆記',pins={'1':['clip','reply']},log=[dict(ref='1:1',pair=['clip','video'],success='edit')],record=dict(grade='A',score='A',last='重試成功',wins=3,role='m'))
 ferry=dict(tab='search',place=2,found=['mural','sail','log'],done=['eye'],proof=['log'],memo='試驗未完成渡輪筆記',pins={'2':['log']})
 fixture={'hc-trial-v1-school':school,'hc-trial-v1-ferry':ferry}
 data={'cookies':[],'origins':[{'origin':origin,'localStorage':[{'name':k,'value':json.dumps(v,ensure_ascii=False)} for k,v in fixture.items()]}]}
 ctx=setup(390,data);go()
 assert ev('completed()===1&&progress(regions[0])===0&&progress(regionById.north)===0&&unlocked("school")&&unlocked("ferry")')
 for _ in range(2):
  start('kowloon','school')
  a=ev('s')
  assert a['record']==school['record'] and a['pins']['1']==['splice','score'] and a['log'][0]['pair']==['splice','video'] and len(a['log'])==5
  assert a['found']==['video','splice','play','voice','key','score'] and a['proof']==['splice','key']
  assert '真相大白' in p.locator('main').inner_text()
  click("notes");assert p.locator(".entry").count()==6
  click("journal log")
  assert p.locator('textarea').input_value()==school['memo']
  snap('old-school-log');click("close");back()
  start('isles','ferry')
  assert ev('s.tab==="search"&&s.place===1&&s.done.includes("eye")')
  assert ev('s.found')[:3]==ferry['found'] and ev('s.pins')==ferry['pins']
  click('notes');click('journal log');assert p.locator('textarea').input_value()==ferry['memo']
  click('close');click('inspect '+ev('game.places[s.place].items.find(x=>!s.found.includes(x))'));click('close')
  snap('old-ferry-resumed')
  back();p.reload()
 assert ev('read("ferry").found.length')==5
 for k,v in fixture.items():assert ev('store.read('+json.dumps(k)+')')==v
 assert not errors,errors
 print('PASS three-era school + ferry, twice. score A retained, 9 → 6 IDs, log, proof, pins, notes, both old keys intact, ferry 3 → 5 found.')
 ctx.close()
 ctx=setup(390,eight);go()
 assert ev('read("quick").record.grade==="S"&&completed()===1&&unlocked("school")&&unlocked("tape")&&!unlocked("tea")')
 start('rookie','quick')
 assert ev('s.record.wins===1&&s.step===3&&prefs.role==="f"')
 print('PASS 8-case real baseline S, old unlocked but untouched area retained.')
 ctx.close()
def mutate():
 ctx=setup(390)
 def change(route):
  r=route.fetch();s=r.text()
  assert s.count("028")==1
  route.fulfill(response=r,body=s.replace("028","791"))
 p.route("**/quick.js*",change);go();click('choose-intro m');click("accept-intro");click("tab search")
 txt=p.locator('.sceneart').text_content()
 assert txt.count("791")==2 and '028' not in txt,txt
 snap('791-shop')
 for k in ['policy','albums','receipt']:
  click('inspect '+k)
  if k!='policy':
   txt=p.locator('dialog').inner_text()
   assert '791' in txt and '028' not in txt,txt
   assert '791' in ev("game.items['"+k+"'].body")
   click('zoom');snap("791-"+k);click('zoom')
  click('close')
 click('tab room');click('who 1');click('ask 1:0');click('pair albums');click('pair receipt');click('challenge')
 assert '791' in p.locator('dialog').inner_text()
 snap('791-question')
 click('tab report');click('suspect 1');click('proof albums');click('proof receipt');click('submit');click('frame')
 assert '791' in p.locator('main').inner_text()
 snap('791-reveal');click('skip')
 assert '791' in p.locator('main').inner_text() and '028' not in ev('JSON.stringify(game)') and ev("s.record.grade==='S'")
 assert not errors,errors
 print('PASS changed exactly one 028 → 791 in response. Scene ×2, receipt + catalogue, script, challenge, reveal, solution and S.')
 ctx.close()

# Inject only into the test context. 2+6+7+5+7 files. The engine, map, list
# and gate definitions have no fixture paths.
fixtureJS="""
for(const [zone,count] of Object.entries({rookie:2,kowloon:6,island:7,north:5,isles:7})){
 for(let i=0;i<count;i++){
  const k='fixture-'+zone+'-'+i;
  const c=structuredClone(cases.quick);
  c.template='quick';c.visual.zone=zone;
  c.title='壓力測試用委託・一封冇署名嘅信・'+k;
  cases[k]=c;
 }
}
"""
def fixtureSetup(width):
 ctx=setup(width)
 def extra(route):
  r=route.fetch()
  route.fulfill(response=r,body=r.text()+fixtureJS)
 p.route('**/draft.js*',extra)
 go();intro()
 assert ev('ids.length===50&&new Set(ids).size===50&&regions.every((r,i)=>r.files.length===10&&r.target===[4,1,1,2,5][i])')
 return ctx
def aligned():
 ok=ev("""()=>{
 const tags=Array.from(document.querySelectorAll('.area-browser .region-card'));
 const map=document.querySelector('.area-browser').getBoundingClientRect()
 const names=Array.from(document.querySelectorAll('.atlas .map-name text'))
 if(names.length!==4||document.querySelector('.land[data-region="rookie"]'))return false
 if(!names.every(t=>{const a=t.getBoundingClientRect();return names.every(u=>{
  const b=u.getBoundingClientRect()
  return t===u||a.right<b.left||b.right<a.left||a.bottom<b.top||b.bottom<a.top
 })}))return false
 return tags.length===5&&tags.every((b,i)=>{
  let a=b.getBoundingClientRect();
  return a.left>=map.left&&a.right<=map.right&&a.height>=44&&tags.every((c,j)=>{
    let x=c.getBoundingClientRect();
    return i===j||a.right<=x.left||x.right<=a.left||x.bottom<=a.top||a.bottom<=x.top
  })
 })&&document.documentElement.scrollWidth===innerWidth
}""")
 assert ok,p.locator('.atlas').inner_text()
def consistent():
 aligned()
 assert ev("""()=>regions.every(r=>{
 const tag=document.querySelector('[data-do="zone '+r.id+'"]')
 const keys=r.files.filter(k=>JSON.parse(localStorage.getItem(key(k)))?.record)
 const land=document.querySelector('.land[data-region="'+r.id+'"]')
 if(r.id!=='rookie' && (!land || land.dataset.state!==tag.dataset.state ||
     land.getAttribute('aria-pressed')!==String(selected===r.id) ||
     !land.getAttribute('aria-label').includes(keys.length+' / 10')))return false
 return tag.getAttribute('aria-pressed')===String(selected===r.id)&&tag.querySelector('b').innerText===keys.length+'/10'&&tag.classList.contains('dim')===!opened.has(r.id)
 })&&document.querySelector('.zonehead small').innerText===progress(regionById[selected])+' / 10'
 && [...document.querySelectorAll('.district .list button')].every((b,i)=>{
 const k=regionById[selected].files[i];return b.dataset.do==='select '+k&&b.innerText.includes('待解鎖')===!unlocked(k)&&b.innerText.includes('已破案')===isDone(k)
 })""")
def win(z,k,again=False):
 start(z,k)
 if again:click('reset');click('restart')
 assert ev('id')==k
 rock=ev('({items:Object.keys(game.items),asked:game.required.map(x=>{const ch=challenge(x);return [speaker(ch.line),ch.line,ch.pair]}),events:game.events,proof:game.proof,culprit:game.culprit})')
 click('tab search')
 for item in rock['items']:click('inspect '+item);click('close')
 click('tab room')
 for i,line,items in rock['asked']:
  click('who '+str(i));click('ask '+line)
  for name in items:click('pair '+name)
  click('challenge')
  if p.locator('dialog[open] [data-do="tab report"]').count():click('tab report')
  else:click("close")
 if ev('s.tab')!='report':click('tab report')
 for i in range(len(rock['events'])):click('order '+str(i))
 click('suspect '+str(rock['culprit']))
 for item in rock['proof']:click('proof '+item)
 click('submit');click('skip')
 assert ev("s.tab==='end'&&s.record.grade==='S'")
 back();consistent()
def thresholds():
 ctx=fixtureSetup(390)
 for index,z in enumerate(['rookie','kowloon','island','north','isles']):
  ks=ev('regionById.'+z+'.files')
  positions=[7,10,1,9,2] if not index else [7,10,8,9,6]
  for n,nth in enumerate(positions):
   k=ks[nth-1]
   win(z,k)
   if not index and not n:
    assert k=='court'
    win(z,k,True)
    assert ev('read("court").record.wins===2&&completed()===1&&opened.size===1')
   assert ev('completed()')==index*5+n+1
   assert ev('opened.size')==min(5,index+1+(n+1>=[4,1,1,2,5][index]))
  p.reload();p.wait_for_selector('.atlas')
  win(z,k,True)
  assert ev('completed()')==index*5+5 and ev('opened.size')==min(5,index+2)
  print('PASS 50 gate',z,'order',positions,'replay and refresh',ev('[...opened]'),ev('completed()'),flush=True)
 snap('50-unlocked',True)
 assert not errors,errors
 ctx.close()
def layout50():
 for width in [320,390,430,768,1366]:
  ctx=fixtureSetup(width);consistent()
  snap('50-map-'+str(width),True)
  for z in ['rookie','kowloon','island','north','isles']:
   click('zone '+z);consistent()
   assert p.locator('.district .list button').count()==10
  click('files')
  assert p.locator('#allfiles button').count()==50
  assert ev('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth+1')
  assert ev("""()=>[...document.querySelectorAll('#allfiles button')].every((b,i)=>b.dataset.do==='file '+filesByZone[i]&&b.innerText.includes('待解鎖')===!unlocked(filesByZone[i])&&b.scrollWidth<=b.clientWidth+1)""")
  snap('50-index-'+str(width))
  for field,value,n in [('zone','isles',10),('district','石硤尾',29),('stars','1',35),('stars','2.5',3),('time','5',35),('time','15',12),('time','30',3),('status','locked',40),('status','fresh',10),('status','done',0)]:
   p.select_option('#by-'+field,value)
   assert p.locator('#allfiles button').count()==n,(field,value,n,p.locator('#resultcount').inner_text())
   p.select_option('#by-'+field,'')
  p.fill('#filename','尾班')
  assert p.locator('#allfiles button').count()==3
  p.select_option('#by-zone','isles')
  click('file ferry')
  assert target('open ferry').is_disabled()
  click('back-files')
  assert p.locator('#allfiles button').count()==1
  click('files');click('file court');click('open court')
  assert ev('id==="court"&&s.started')
  back();click('files');p.select_option('#by-status','active')
  assert p.locator('#allfiles button').count()==1
  print('PASS 50 UX',width,'all 5 map zones, 50 indexed, filters, navigation, no overlap, no overflow, startup ms',round(ev('performance.getEntriesByType("navigation")[0].loadEventEnd')),flush=True)
  assert not errors,errors
  ctx.close()
if __name__=='__main__':
 import sys
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  for test in sys.argv[1:] or ['legacy','mutate','layout50','thresholds']:
   try:globals()[test]()
   except Exception:
    snap('error-'+test)
    raise
