import sys,json
from playwright.sync_api import sync_playwright
from pathlib import Path
tag=sys.argv[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 c=b.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,reduced_motion='reduce')
 p=c.new_page();p.set_default_timeout(8000)
 p.goto('http://127.0.0.1:3581/'+tag+'/',wait_until='networkidle')
 p.add_script_tag(path='node_modules/axe-core/axe.min.js')
 def act(key):
  t=p.locator('[data-do="'+key+'"]:visible').first
  t.focus();p.keyboard.press('Enter')
 def check(label):
  p.wait_for_timeout(120)
  result=p.evaluate("""async()=>{const root=document.querySelector('dialog[open]')||document;
  const {violations,incomplete}=await axe.run(root,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
  return {violations,incomplete,small:[...root.querySelectorAll('button,summary')].filter(e=>e.offsetWidth&&Math.min(e.offsetWidth,e.offsetHeight)<44).map(e=>[e.dataset.do||e.nodeName,e.offsetWidth,e.offsetHeight]), focus:document.activeElement.dataset.do||document.activeElement.nodeName}}""")
  Path(tag+'-'+label+'.json').write_text(json.dumps(result,ensure_ascii=False))
  print(label,result['focus'],result['small'][:6],[(v['id'],len(v['nodes']),v['nodes'][0]['target']) for v in result['violations']],flush=True)
 check('intro');act('choose-intro m');check('brief');act('accept-intro');check('start')
 act('tab search');check('search');act('inspect receipt');check('receipt');p.keyboard.press('Escape');check('closed')
 for k in ('policy','albums'):act('inspect '+k);act('close')
 act('tab room');act('who 1');check('room');act('ask 1:0');act('pair policy');check('pair');act('challenge');check('wrong')
 act('close');act('tab report');check('report');act('notes');check('notes')
 p.keyboard.press('Escape');act('home');check('map');act('files');check('files')
