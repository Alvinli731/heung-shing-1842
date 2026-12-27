"""Read-only contact sheets for art QA, with real CSS crops and labels."""
import acceptance as a
import json
dest=a.out/'gallery'
dest.mkdir(exist_ok=True)
with a.sync_playwright() as pw:
 a.browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 ctx=a.setup(1460)
 a.go()
 p=a.p
 cases=a.ev('ids')
 totals=[0,0,0,0]
 p.add_style_tag(content="""body,body.home {margin:0;width:1460px;background-color:#111d29}
 body main{display:grid;gap:12px;width:1430px;padding:18px;margin:auto;grid-template-columns:repeat(4,1fr)}
 header{display:none}
 main article{grid-column:1/-1;display:flex;align-items:center;gap:28px;margin:4px 0 8px}
 main article .face{--size:82px}
 main h2{font-size:22px}
 main .thumb{font-size:15px;line-height:2}main .sceneart{grid-column:span 2}
 main .thumb span:first-child{border-radius:0}
 main aside{display:flex;align-items:center;gap:10px}
 .fac-copy{font-size:16px}""")
 for k in cases:
  result=p.evaluate(r"""async k=>{
    id=k;game=cases[k];s=fresh();
    const wrap=(title,x)=>'<article><h2>'+title+'</h2>'+x+'</article>';
    const spots=game.places.flatMap(p=>p.items);
    main.innerHTML=wrap(k+'　'+game.title,game.people.map((p,i)=>'<aside>'+person(i)+'</aside>').join(''))+
      game.places.map((p,i)=>'<div class="sceneart">'+scenePicture(id,i)+'</div>').join('')+
      wrap('現場物件裁圖','')+
      spots.map(x=>'<div class="thumb">'+(game.items[x]?.title||x)+' '+crop(x)+'</div>').join('')+
      wrap('真相分鏡','')+
      world[id].frames.map((x,i)=>'<div class="thumb">'+game.reveal[i][0]+crop(x)+'</div>').join('')+
      wrap('證物簿','')+
      Object.keys(game.items).map(x=>'<div>'+game.items[x].title+exhibit(id,x)+'</div>').join('');
    const srcs=Array.from(new Set([...document.querySelectorAll('main .picture,main .face')].map(e=>getComputedStyle(e).backgroundImage).filter(s=>s.startsWith("url(")).map(s=>s.slice(5,-2))));
    if(game.visual?.props){
      const w=world[k];
      const poster=document.createElement('div');
      poster.innerHTML=cover(k);
      const im=poster.querySelector('img');
      const layered=['market','broth','stage'].includes(k);
      if(!im?.src.endsWith('/art/'+k+(layered?'-emblem.svg':'-poster.webp')))throw Error(k+' poster');
      if(layered){
        const setting='art/'+k+'-poster.webp';
        if(!im.parentElement.style.getPropertyValue('--setting').includes(setting))throw Error(k+' setting');
        srcs.push(setting);
      }
      srcs.push(im.src);
      if(!srcs.some(u=>u.endsWith('/'+k+'-rooms.webp'))||!srcs.some(u=>u.endsWith('/'+w.cast[0]+'.webp')))throw Error(k+' missing room or face');
      if(main.querySelectorAll('.fac-art svg').length!==spots.length)throw Error(k+' missing diagram');
      for(const label of main.querySelectorAll('.fac-art svg text')){
        const box=label.getBBox();
        if(box.x<0||box.x+box.width>280||box.y<0||box.y+box.height>138)throw Error(k+' cropped label '+label.textContent);
      }
    }
    await Promise.all(srcs.map(src=>{const img=new Image;img.src=src;return img.decode()}));
    await document.fonts.ready;
    const bad=Array.from(document.querySelectorAll('main .thumb .picture')).filter(x=>{let a=x.getBoundingClientRect(),b=x.parentElement.getBoundingClientRect();return a.top>b.top+1||a.bottom+1<b.bottom||a.left>b.left+1||a.right+1<b.right});
    return {bad:bad.length,error:/undefined|NaN|\[object Object\]/.test(main.innerHTML),dims:[game.people.length,spots.length,world[id].frames.length,Object.keys(game.items).length]};
  }""",k)
  assert not result['bad'] and not result['error'],(k,result)
  print(k,result,flush=True)
  totals=[a+b for a,b in zip(totals,result['dims'])]
  p.locator('main').screenshot(path=dest/(k+'.jpg'),quality=90)
 print("TOTALS portraits, hotspot crops, storyboard crops, exhibits",totals)
 assert totals==[69,112,78,110] and not a.errors
 ctx.close()
