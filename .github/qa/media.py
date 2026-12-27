"""Inspect actual zoom, diagrams and replay on case data. No user storage."""
import acceptance as a
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (320,390,430,1366):
  ctx=a.setup(width);p=a.p;p.set_default_timeout(12000);tap=a.click
  assert not ctx.cookies()
  a.go();tap('choose-intro m');tap('accept-intro');tap('tab search')
  for item in ('policy','receipt','albums'):
   tap('inspect '+item)
   size=lambda:float(p.locator('dialog .fac').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)'))
   base=size();tap('zoom');assert size()>base
   assert a.ev("modal.scrollWidth<=modal.clientWidth+1")
   if item!='policy':assert '028' in p.locator('dialog').inner_text()
   a.snap('enlarge-'+str(width)+item)
   tap('zoom');assert size()==base
   tap('close')
  assert not a.errors
  ctx.close()
  print('PASS',width,'blank first case 3 zoom/restore, 028')
 data=json.load(open('example23.json'));data['origins'][0]['origin']=a.origin
 ctx=a.setup(390,data);p=a.p;p.set_default_timeout(12000);a.go()
 a.start('island','tea');tap('rerun')
 for _ in range(4):tap('frame')
 p.locator('.recheck > summary').tap()
 read=lambda:a.ev("""()=>[...document.querySelectorAll('.recheck .fac-art svg text')].map(t=>[t.textContent,t.getScreenCTM().a])""")
 before=read();tap('compare');after=read()
 assert before!=after
 for (key,x),(_,y) in zip(before,after):
  if key=='TIPS':assert x<0<y
  if key in ('REC','15:12'):assert x==y and x>0
 a.snap('mirror-corrected',True)
 assert not a.errors
 ctx.close()
 print('PASS mirror only flips reflection')
 for width in (320,390,430,1366):
  ctx=a.setup(width,data);a.go()
  result=a.ev("""()=>{
   let count=0,items=0;
   const check=(label,where)=>{for(const el of [document.documentElement,...document.querySelectorAll(where)])if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)throw Error(id+' '+label+' '+el.className)};
   for(const key of ids){
    id=key;game=cases[key];s=structuredClone(read(key));
    for(const k of Object.keys(game.items)){
     main.innerHTML='<div class="item large">'+exhibit(key,k)+'</div>';
     check(k,'.fac,.fac-art,.fac-copy');items++;
    }
    for(let n=0;n<game.reveal.length;n++){
     s.step=n+1;main.innerHTML=reveal();
     const box=main.querySelector('details.recheck');
     box.open=true;
     if(!box.querySelector('.fac'))throw Error(key+' '+n);
     check(n,'.panel,.fac,.fac-art,.fac-copy');count++;
    }
   }
   return [items,count];
  }""")
  assert result==[110,78] and not a.errors
  ctx.close();print('PASS',width,'110 enlarged exhibits, 78 expanded frames')
