"""Fast full-branch supplement. Click rendered controls from blank profiles.
These DOM click journeys check data and layout. Use fifteen.py for hit testing."""
import acceptance as a
from fifteen import JOURNEY
from playwright.sync_api import sync_playwright

journey=r"""async ([keys,role])=>{
 const check=(flag,label)=>{if(!flag)throw Error(id+' '+label)};
 const click=action=>{
  const el=(modal.open?modal:document).querySelector('[data-do="'+action+'"]');
  check(el&&!el.disabled&&el.getBoundingClientRect().width>0,action);
  el.click();
 };
 const go=async(action)=>{
  const change=new Promise(resolve=>addEventListener('hashchange',resolve,{once:true}));
  click(action);await change;
 };
 const layout=where=>{
  for(const el of [document.documentElement,...document.querySelectorAll('dialog[open],.panel,.strip,.cross .sheet,.fac')]){
   if(el.clientWidth)check(el.scrollWidth<=el.clientWidth+1,where+' '+el.className);
  }
 };
 check(!completed(),'dirty storage');
 click('choose-intro '+role);click('skip-intro');
 click('sound');click('mute');click('close');
 let frames=0;
 for(const k of keys){
  click('zone '+world[k].zone);click('select '+k);click('open '+k);check(id===k,'wrong route');
  layout('intro');click('tab search');
  game.places.forEach((room,i)=>{
   click('place '+i);
   for(const item of room.items){click('inspect '+item);layout('item');click('close')}
  });
  click('tab room');
  for(const q of game.challenges){
   click('who '+speaker(q.line));click('ask '+q.line);
   for(const x of q.pair)click('pair '+x);
   click('challenge');check(s.done.includes(q.id),q.id);click('close');
  }
  click('tab report');layout('report');
  game.events.forEach((_,i)=>click('order '+i));
  if(game.choice)click('choice '+game.choice.answer);
  click('suspect '+game.culprit);
  const [first,second]=game.proof,other=Object.keys(game.items).find(x=>!game.proof.includes(x));
  click('proof '+first);click('proof '+other);
  const found=s.found.join(),done=s.done.join();
  click('submit');check(s.tab==='fail'&&s.reason.includes('人揀啱咗'), 'missing reason');click('retry');
  check(found===s.found.join()&&done===s.done.join(),'evidence lost');
  click('proof '+other);
  if(game.proofAlternatives&&innerWidth===390){
   click('proof '+first);
   game.proofAlternatives[0].forEach(x=>click('proof '+x));
  }else click('proof '+second);
  click('submit');
  check(s.tab==='end'&&s.record.score==='B','failed retry');
  for(const _ of game.reveal){
   click('frame');layout('reconstruction');frames++;
   if(game.visual?.props){
    const box=document.querySelector('.panel-art>svg').getBoundingClientRect();
    check(box.width>=230&&Math.abs(box.height/box.width-138/280)<.01,'diagram too small');
   }
  }
  click('frame');layout('end');await go('home');
 }
 return [completed(),frames,ids.every(k=>read(k).record.wins===1)];
}"""
with sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for i,width in enumerate([320,430,390,768,1366]):
  ctx=a.setup(width);a.go()
  assert a.p.evaluate(journey,[JOURNEY,'fm'[i%2]])==[23,78,True]
  a.p.reload()
  assert a.ev('completed()===23') and not a.errors,a.errors
  print('PASS',width,'23 DOM journeys from blank, wrong proof, B, 78 frames, reload, no overflow',flush=True)
  ctx.close()
