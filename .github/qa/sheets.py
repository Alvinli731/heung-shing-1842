"""Exercise the real inspection sheet, not just the full-width exhibit."""
import acceptance as a
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,390,430,768,1366]:
  ctx=a.setup(width);a.go()
  report=a.ev("""()=>{
    let drawn=0,windows=0,issues=[];
    const check=key=>{
      for(const el of [modal,...modal.querySelectorAll('.fac,.fac-art,.fac-copy,.sheet,.fac-meta')])
        if(el.scrollWidth>el.clientWidth+1)issues.push([id,key,el.className,el.scrollWidth,el.clientWidth]);
    };
    for(const key of ids){
      id=key;game=cases[id];s=fresh();
      for(const [k,item] of Object.entries(game.items)){
        show(item.title,detail(k,true),'evidence');
        check(k);drawn++;
        const zoom=modal.querySelector('.zoom'),pane=modal.querySelector('.art-window');
        const before=pane?.querySelector('svg').getBoundingClientRect().width;
        zoom.click();check(k+'-large');
        if(pane){
          const svg=pane.querySelector('svg');
          if(svg.getBoundingClientRect().width<=before)issues.push([id,k,'no growth']);
          if(pane.scrollWidth>pane.clientWidth+1){
            windows++;pane.scrollLeft=999;
            if(!pane.closest('.can-pan')||pane.scrollLeft<1)issues.push([id,k,'pan']);
          }
        }
        zoom.click();
        if(pane&&pane.scrollLeft)issues.push([id,k,'reset']);
      }
    }
    modal.close();
    return {drawn,windows,issues};
  }""")
  print(width,report,flush=True)
  assert not a.errors and report['drawn']==110 and not report['issues']
  ctx.close()
