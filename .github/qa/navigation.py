"""Touch, keyboard and lazy cover checks on the candidate."""
import acceptance as a
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (320,390,430):
  ctx=a.setup(width);p=a.p;p.set_default_timeout(12000);a.go()
  def header():
   boxes=a.ev("""()=>[...bar.querySelectorAll('button,.brand')].filter(b=>b.offsetWidth).map(b=>{let r=b.getBoundingClientRect();return [b.dataset.do,r.left,r.right,r.width,r.height]})""")
   assert all(x[1]>=0 and x[2]<=width and (x[0]==None or min(x[3:])>=44) for x in boxes),boxes
   assert all(x[2]<=y[1]+.1 for x,y in zip(boxes,boxes[1:])),boxes
  header()
  a.click('choose-intro f');a.click('accept-intro');header()
  a.click('tab search');header()
  def key(k):
   a.target(k).focus();p.keyboard.press('Enter')
  key('inspect receipt');p.keyboard.press('Escape')
  p.wait_for_function("document.activeElement.dataset.do==='inspect receipt'")
  a.click('home');p.wait_for_selector('.atlas');header()
  a.click('files')
  rows=p.locator('#allfiles >button');assert rows.count()==23
  p.wait_for_timeout(400)
  pending=p.locator('#allfiles [data-cover]').count()
  assert 0<pending<23
  for row in rows.all():
   row.scroll_into_view_if_needed()
   row.locator('.cover:not([data-cover])').wait_for()
   row.evaluate("""async el=>{let img=el.querySelector('img');if(img){img.loading='eager';await img.decode()}}""")
  assert not a.errors
  print('PASS',width,'headers, Escape, lazy covers delayed',pending,'resolved all 23',flush=True)
  ctx.close()
