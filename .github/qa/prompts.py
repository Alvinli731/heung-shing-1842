"""Exhaust the 48 challenge sheets at each width. UI journeys run separately.
Use the old all-win storage fixture to access *every* disputed line directly.
"""
import acceptance as a
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
profile=json.load(open('example23.json'))
profile['origins'][0]['origin']=a.origin
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (320,390,430,1366):
  ctx=a.setup(width,profile);a.go()
  total=0
  # Synchronous DOM clicks exercise the game's listeners without scrolling 48
  # dialogs into view. The separate touch and mouse journeys use tap/click.
  for k in a.ev('ids'):
   results=a.p.evaluate("""key=>{
    id=key;game=cases[id];s=structuredClone(read(id));s.tab='room';s.log=[];render();
    const check=(ok,msg)=>{if(!ok)throw Error(key+' '+msg)};
    const click=(el,op)=>{
      const b=el.querySelector('[data-do="'+op+'"]');
      check(b&&!b.disabled,op+' unavailable');b.click();
    };
    const valid=()=>[modal,...modal.querySelectorAll('.sheet,.picker,.pick,.feedback,.primary,.past')]
       .every(e=>e.scrollWidth<=e.clientWidth+1);
    for(const q of game.challenges){
      s.who=speaker(q.line);render();click(main,'ask '+q.line);
      const n=q.pair.length;
      check(valid()&&needed(q.line)===n,'size/count '+q.id);
      const sets=n===1?s.found.map(x=>[x]):s.found.flatMap((x,i)=>s.found.slice(i+1).map(y=>[x,y]));
      const wrong=sets.find(x=>!matchInterview(q.line,x));
      for(const k of wrong)click(modal,'pair '+k);
      click(modal,'challenge');
      check(valid()&&modal.querySelector('.feedback').textContent===(q.near?.[wrong[0]]||q.gap),'feedback '+q.id);
      click(modal,'close');click(main,'ask '+q.line);
      const past=modal.querySelector('.past');
      past.open=true;
      check(valid()&&wrong.every(k=>past.textContent.includes(game.items[k].title)),'history '+q.id);
      for(const k of [...wrong].reverse())click(modal,'pair '+k);
      check(modal.querySelector('[data-do=challenge]').disabled,'duplicate '+q.id);
      for(const k of wrong)click(modal,'pair '+k);
      for(const k of q.pair)click(modal,'pair '+k);
      click(modal,'challenge');
      check(s.log.at(-1).success===q.id&&valid(),'success '+q.id);
      click(modal,'close');
      for(const group of q.alternatives||[]){
        click(main,'ask '+q.line);
        for(const k of [...group].reverse())click(modal,'pair '+k);
        click(modal,'challenge');
        check(s.log.at(-1).success===q.id&&valid(),'alternative '+q.id);
        click(modal,'close');
      }
    }
    return game.challenges.length;
   }""",k)
   total+=results
  assert total==48 and not a.errors
  print('PASS',width,'23 cases, 48 guides/counts, wrong reasons, history, reversed duplicates, corrections, no horizontal overflow')
  ctx.close()
