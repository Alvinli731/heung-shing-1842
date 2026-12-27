"""Start at the actual first-commission CTA. Exercise single-clue questioning on touch."""
import acceptance as a
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,390,430]:
  ctx=a.setup(width);a.go()
  tap=a.click;p=a.p;ev=a.ev;p.set_default_timeout(9000)
  tap('choose-intro f');tap('accept-intro')
  p.wait_for_selector('.witnesses')
  assert ev("id==='quick' && !s.found.length")
  tap('tab search');tap('inspect receipt');tap('close')
  tap('tab room');tap('who 1');tap('ask 1:0')
  assert ev("s.found.length===1 && needed(question)===1")
  tap('pair receipt')
  assert a.target('challenge').is_enabled()
  assert ev("document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1")
  a.snap('single-'+str(width))
  tap('challenge')
  assert ev("s.done.length===1 && s.log[0].pair.join()==='receipt'")
  tap('close');tap('tab report')
  assert not p.locator('[data-do=submit]').count()
  tap('tab search');tap('inspect policy');tap('close');tap('inspect albums');tap('close')
  tap('tab room');tap('who 1');tap('ask 1:0');tap('pair policy');tap('challenge')
  assert a.target('challenge').is_disabled() and '呢句用過' in a.target('pair policy').inner_text()
  assert ev("s.log.length===2 && s.log[1].reason===game.challenges[0].gap && s.failed===0")
  a.snap('reason-'+str(width))
  tap('pair receipt')
  assert a.target('challenge').is_enabled() and ev("pair.join()==='receipt'")
  tap('close');p.reload();tap('ask 1:0');tap('pair policy')
  assert a.target('challenge').is_disabled() and ev('s.log.length===2')
  tap('close');tap('notes');tap('journal log')
  assert ev("modal.textContent.includes(s.log[1].reason)")
  tap('close');tap('tab report');tap('suspect 1');tap('proof receipt');tap('submit')
  assert ev("s.tab==='report'&&s.failed===0")
  tap('proof albums');tap('submit');tap('skip')
  assert ev("s.record.score==='S'") and not a.errors
  print('PASS',width,'first commission, one item, duplicate feedback, reload, two final exhibits, S')
  ctx.close()
 # Legacy 23-case profile: the old quick question needed two items. Keep the old entry.
 data=json.load(open('example23.json'));data['origins'][0]['origin']=a.origin
 ctx=a.setup(390,data);a.go()
 assert ev("ids.every(k=>read(k).record.wins===1)&&completed()===23")
 a.start('rookie','quick');tap('notes');tap('journal log')
 assert ev("s.log[0].pair.length===2 && modal.textContent.includes('取貨收據') && modal.textContent.includes('唱片目錄')")
 tap('close');tap('reset');tap('restart');a.p.reload()
 assert ev("s.log.length===0&&s.record.wins===1&&completed()===23&&read('stage').done.length===2") and not a.errors
 print('PASS previous 23-case profile and old two-item log, restart preserves wins')
 ctx.close()
