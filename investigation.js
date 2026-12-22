'use strict';
const $ = (s,root=document) => root.querySelector(s);
const main=$('main'), bar=$('#bar'), modal=$('dialog');
const ids=Object.keys(cases);
// Match the rows in the portrait sheet regardless of the order of the case scripts.
const portraitRows={school:0,cinema:1,ferry:2};
const icons={
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  book:'<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15"/>',
  volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  back:'<path d="M4 12h16M11 5l-7 7 7 7"/>', next:'<path d="M4 12h16M13 5l7 7-7 7"/>',
  right:'<path d="m9 5 7 7-7 7"/>', close:'<path d="M5 5l14 14M5 19 19 5"/>',
  folder:'<path d="M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20"/>',
  room:'<path d="M3 4h18v13H11l-6 4v-4H3zM7 9h10M7 12h6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  paper:'<path d="M5 2h10l4 4v16H5zM14 2v5h5M9 11h6M9 15h6"/>',
  pen:'<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4M12 21h9"/>',
  check:'<path d="m4 12 5 5L20 6"/>', reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>'
};
const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
const btn = (action,body,cls='',attrs='') => `<button type="button" data-do="${action}" class="${cls}" ${attrs}>${body}</button>`;
const heading = (small,big) => `<div class="heading"><div class="eyebrow">${small}</div><h1>${big}</h1></div>`;
const join = (list,fn) => list.map(fn).join('');
const marker = n => String(n).padStart(2,'0');
let game,id,s,question,pair=[],persistent=true;
const cache={};
const key=()=>`hc-trial-v1-${id}`;
function fresh(){
  return {tab:'start',found:[],done:[],place:0,who:0,order:[],suspect:null,proof:[],ending:null};
}
function save(){
  if(!game)return;
  cache[id]=s;
  try {localStorage.setItem(key(), JSON.stringify(s))} catch {persistent=false}
}
function route(){
  modal.close();
  id=location.hash.slice(1);
  game=ids.includes(id)?cases[id]:null;
  if(game){
    s=cache[id];
    if(!s) try{s=JSON.parse(localStorage.getItem(key()))}catch{persistent=false}
    s=s||fresh();
  }
  render();
}
function jump(tab){
  s.tab=tab;
  render();
}
function render(top=true){
  save();
  const home=!game;
  document.title=`${home?'選擇案件':game.title}｜香城探案錄`;
  document.body.className=home?'home':'playing';
  const logo=`<div class="brand"><img src="art/mark.svg" alt="">香城探案錄</div>`;
  bar.innerHTML=(home?logo:btn('home',`${icon('back')}<span>${game.title}</span>`,'back','aria-label="返回選擇案件"'))+
    `<div class="tools">${home?'':btn('notes',`${icon('folder')}筆記`)}
     ${btn('help',`${icon('book')}<span>玩法指南</span>`,'help','aria-label="玩法指南"')}
     <i></i>${soundButton()}</div>`;
  if(home){
    main.innerHTML=heading('CASE FILES','選擇案件')+
      `<div class="cases">${join(ids,k=>{
        const a=cases[k];
        return `<a class="case" href="#${k}"><img src="art/${k}.webp" alt="">
          <div class="caption"><div class="map">${icon('pin')}${a.location}</div>
          <h2>${a.title}<svg aria-hidden="true" viewBox="0 0 38 16"><path d="M1 8h35M28 1l8 7-8 7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></h2>
          <p>${a.hook}</p></div></a>`;
      })}</div><footer>所有人物、地點及案件純屬虛構</footer>`;
  }else{
    const tabs=[['room','room','口供室'],['search','search','現場搜證'],['report','pen','結案']];
    const nav=['start','end'].includes(s.tab)?'':`<nav>${join(tabs,([key,ic,label])=>btn('tab '+key,icon(ic)+label,key===s.tab?'active':''))}</nav>`;
    main.innerHTML=nav+({start:opening,room,search,report,end:reveal})[s.tab]();
  }
  if(top){window.scrollTo(0,0); main.focus({preventScroll:true})}
}
function show(title,body,cls=''){
  modal.className=cls;
  modal.innerHTML=`<div class="dialogbar"><h2 id="dialog-title">${title}</h2>${btn('close',icon('close'),'x','aria-label="關閉"')}</div><div class="sheet">${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  $('.x',modal).focus({preventScroll:true});
}
function help(){
  show('玩法指南',`<div class="instructions">${join([
    ['聽口供','揀一宗案，先聽齊三個人喺同一間房講嘅口供。'],
    ['去現場搜證','揀地點，逐件打開現場物件。證物同口供都會記入筆記，隨時可以翻查。'],
    ['返房質問','揀人，再揀一句原話。用兩件證物一齊質問，留意辯解同插話。可以再問新口供，問錯幾多次都得。'],
    ['還原真相','查齊證物、問清楚關鍵口供，再按先後次序點選事件，指認犯案人同兩件證物。講過大話，未必就係犯案嗰個。']
  ],([title,line],i)=>`<section><b>${marker(i+1)}</b><div><h3>${title}</h3><p>${line}</p></div></section>`)}</div>
  <p class="muted">${persistent?'三案獨立存檔。用同一個瀏覽器再揀同一宗案，就可以繼續。':'瀏覽器未開放儲存。進度只會保留到關閉或重新載入網頁。'}</p>
  ${game?btn('reset',icon('reset')+'由頭再玩呢一案','sub'):btn('close','知道喇','primary wide')}`);
}
function face(i){
  return `<span class="face" aria-hidden="true" style="background-position:${i*50}% ${portraitRows[id]*50}%"></span>`;
}
function person(i){
  const p=game.people[i];
  return `${face(i)}<span class="name">${p.name}<small>${p.role}</small></span>`;
}
function banner(label){
  return `<section class="banner" style="--cover:url(art/${id}.webp)"><div class="map">${icon('pin')}${game.location} · ${game.room}</div><h1>${label}</h1><p>${game.intro}</p></section>`;
}
function opening(){
  return banner('初次口供')+
    `<div class="witnesses">${join(game.people,(p,i)=>`<section class="panel"><h3>${person(i)}</h3>${join(p.lines,line=>`<p>「${line}」</p>`)}</section>`)}</div>
     <div class="actions">${btn('tab search','出發搜證'+icon('next'),'primary')}</div>`;
}
function choosePeople(action,who){
  return `<div class="people">${join(game.people,(p,i)=>btn(action+' '+i,person(i),'panel',`aria-pressed="${i===who}"`))}</div>`;
}
function challenge(key){return game.challenges.find(ch=>ch.id===key)}
function lines(who){
  const list=game.people[who].lines.map((line,i)=>[`${who}:${i}`,line,'初次口供']);
  for(const key of s.done){
    const ch=challenge(key);
    ch.responses.forEach(([i,line],n)=>{
      if(who===i)list.push([`${key}:${n}`,line,who===speaker(ch.line)?'補充口供':'插話']);
    });
  }
  return list;
}
function speaker(ref){
  const [src,num]=ref.split(':');
  return challenge(src)?.responses[num][0]??Number(src);
}
function quote(ref){
  return lines(speaker(ref)).find(row=>row[0]===ref)[1];
}
function room(){
  const p=game.people[s.who];
  return `<section class="chapter"><div class="kicker">${icon('pin')}${game.location}</div><h1>${game.room}</h1>
    <p>三個人都喺度。先揀人，再揀一句原話，用兩件證物一齊質問。</p></section>
    ${choosePeople('who',s.who)}
    <section class="panel quotes"><h2>${p.name}嘅口供</h2>
    ${join(lines(s.who),([ref,line,source])=>btn('ask '+ref,`<span><small>${source}</small>「${line}」</span>${icon('right')}`,'quote'))}</section>
    <div class="actions">${btn('tab search',icon('search')+'去搜證','sub')}${btn('tab report','整理推理'+icon('next'),'sub')}</div>`;
}
function search(){
  const place=game.places[s.place];
  return `<section class="chapter"><div class="kicker">${icon('pin')}${game.location}</div><h1>現場搜證</h1><p>揀地點，打開物件仔細睇。已收集 ${s.found.length} / ${Object.keys(game.items).length} 件證物。</p></section>
  <div class="searchgrid"><div class="places">${join(game.places,({name,items},i)=>btn('place '+i,`${name}<small>${items.filter(k=>s.found.includes(k)).length} / ${items.length}</small>`,'panel',`aria-pressed="${s.place===i}"`))}</div>
  <section class="panel scene"><h2>${place.name}</h2><p>${place.scene}</p>
  ${join(place.items,k=>btn('inspect '+k,`${icon('paper')}${game.items[k].title}${s.found.includes(k)?`<small>${icon('check')}已收錄</small>`:icon('right')}`,'object'))}</section></div>
  <div class="actions">${btn('tab room','返'+game.room+icon('next'),'primary')}</div>`;
}
function detail(k){
  const a=game.items[k];
  return `<div class="item"><small>${a.kind}</small><p>${a.body}</p></div>`;
}
function inspect(k){
  if(!s.found.includes(k))s.found.push(k);
  render(false);
  const next=game.places[s.place].items.find(x=>!s.found.includes(x));
  show(game.items[k].title,detail(k)+`<div class="stamp">${icon('check')}已收錄入筆記</div><div class="actions">${btn('close','收好',next?'sub':'primary')}${next?btn('inspect '+next,'睇下一件'+icon('next'),'primary'):''}</div>`,'evidence');
}
function notes(){
  show('調查筆記',`<div class="notes"><h3>${game.question}</h3><p>${game.intro}</p>
    <h3>證物　${s.found.length} / ${Object.keys(game.items).length}</h3>
    ${join(s.found,k=>`<details><summary>${game.items[k].title}</summary>${detail(k)}</details>`)||'<p>去現場打開物件，就可以收集證物。</p>'}
    <h3>口供記錄</h3>
    ${join(game.people,(p,i)=>`<details><summary>${p.name} · ${p.role}</summary>${join(lines(i),([ref,line,tag])=>`<small>${tag}</small><p>「${line}」</p>`)}</details>`)}
    ${s.done.length?`<h3>質問記錄</h3>${join(s.done,key=>{
      const ch=challenge(key);
      return `<details><summary>${game.people[speaker(ch.line)].name} · ${quote(ch.line)}</summary>${dialogue(ch)}</details>`;
    })}`:''}</div>`);
}
function dialogue(ch){
  return `<p class="why"><small>你</small>${ch.why}</p>${join(ch.responses,([i,line])=>`<div class="response">${face(i)}<p><small>${game.people[i].name}${i!==speaker(ch.line)?' · 插話':''}</small>${line}</p></div>`)}`;
}
function picker(arr,action){
  return `<div class="picker">${join(s.found,k=>`<div class="pick">
    ${btn(action+' '+k,`<span>${icon('check')}</span>${game.items[k].title}`,'',`aria-pressed="${arr.includes(k)}"`)}
    ${btn('look '+k,icon('eye'),'look',`aria-label="翻查${game.items[k].title}" aria-expanded="false"`)}
    <div hidden>${detail(k)}</div></div>`)}</div>`;
}
function feedback(){return `<p role="status" class="feedback"></p>`}
function ask(ref){
  question=ref;pair=[];
  const who=speaker(ref);
  show('質問'+game.people[who].name,`<blockquote>「${quote(ref)}」</blockquote>`+
    (s.found.length<2?`<p>要有兩件證物先可以質問。</p>${btn('tab search','去現場搜證','primary')}`:
    `<p class="muted">揀兩件證物，撳眼睛圖示翻查內容。</p>${picker(pair,'pair')}
    <div class="sticky">${feedback()}${btn('challenge','一齊質問　0 / 2','primary wide','disabled')}</div>`),'cross');
}
function samePair(a,b){return b.length===2 && a.every(k=>b.includes(k))}
function answer(){
  const ch=game.challenges.find(c=>c.line===question && [c.pair,...(c.alternatives||[])].some(x=>samePair(x,pair)));
  const p=game.people[speaker(question)];
  if(!ch){
    let miss=p.miss;
    if(id==='school' && question==='0:0' && pair.includes('splice'))miss='淨係睇到兩段時間，點知我嗰陣講緊咩？';
    if(id==='cinema' && question==='0:0' && pair.includes('gold'))miss='原畫係有金粉，咁紀念版呢？';
    if(id==='cinema' && question==='1:1' && pair.includes('sale'))miss='邊度有寫「尾場友」就係我呀？';
    if(id==='ferry' && question==='2:1' && pair.includes('gate'))miss='有話道閘開過，冇話邊個揸匙喎。';
    if(id==='ferry' && question==='1:1' && pair.includes('note'))miss='我係有覆過阿媽，你對過響鐘時間未？';
    if(id==='school' && question==='2:1' && pair.includes('play'))miss='張紙得個代碼，你點知佢代表啲咩？';
    if(id==='school' && question==='2:1' && pair.includes('manual'))miss='本說明書講咁多種播法，知道今次係邊種咩？';
    $('.feedback',modal).textContent=`${p.name}：「${miss}」　撳已揀嘅證物可以換。`;
    return;
  }
  const old=s.done.includes(ch.id);
  if(!old)s.done.push(ch.id);
  render(false);
  show(old?'重溫對話':'同場回應',`<blockquote>${p.name}：「${quote(question)}」</blockquote>
    ${dialogue(ch)}<p class="muted">新舊口供都保留喺口供室同筆記。</p>${btn('close','繼續調查','primary wide')}`);
}
function toggle(arr,k,b,submit){
  const chosen=arr.includes(k);
  const msg=$('.feedback',b.closest('.sheet')||main);
  if(!chosen && arr.length===2){
    msg.textContent='已經揀咗兩件。撳已揀嘅證物取消，再揀過。';
    return;
  }
  msg.textContent='';
  if(chosen)arr.splice(arr.indexOf(k),1);
  else arr.push(k);
  b.setAttribute('aria-pressed',!chosen);
  if(submit){
    submit.disabled=arr.length!==2;
    submit.textContent=`一齊質問　${arr.length} / 2`;
  }
  save();
}
const proofPrompts={
  school:'邊兩件證物對得上播出一刻嘅操作，同埋房內嘅人？',
  cinema:'邊兩件證物可以由頂包嗰張紙，一路追到經手人？',
  ferry:'配合口供，邊兩件證物可以確認響鐘嘅位置，同埋有幾多人掂到手柄？'
};
function report(){
  const left=Object.keys(game.items).length-s.found.length;
  const pending=game.required.some(k=>!s.done.includes(k));
  const title=`<section class="chapter"><div class="kicker">${game.title}</div><h1>結案推理</h1></section>`;
  if(left||pending){
    return title+`<section class="panel lock"><h2>${game.question}</h2>
      <p>交答案之前，仲有以下資料要補返。</p>
      ${left?`<p>現場仲有 ${left} 件證物未睇。</p>${btn('tab search','繼續搜證'+icon('next'),'sub')}`:''}
      ${pending?`<p>${game.need}</p>${btn('tab room','返'+game.room+icon('next'),'sub')}`:''}</section>`;
  }
  return title+`<section class="panel step"><h2><b>01</b>還原經過</h2><p>依時間順序撳四件事。再撳一次可以取消。</p>
    <div class="order">${join([[2,0,3,1],[1,3,2,0],[3,0,2,1]][ids.indexOf(id)],i=>btn('order '+i,`<span>${s.order.includes(i)?s.order.indexOf(i)+1:''}</span>${game.events[i]}`,'',`aria-pressed="${s.order.includes(i)}"`))}</div>
    ${btn('clear',icon('reset')+'重新排序','clear')}</section>
    <section class="panel step"><h2><b>02</b>${game.question}</h2>${choosePeople('suspect',s.suspect)}</section>
    <section class="panel step"><h2><b>03</b>支持指控嘅證物</h2><p>${proofPrompts[id]}再撳已揀嘅證物可以取消。</p>${picker(s.proof,'proof')}</section>
    <div class="submit">${feedback()}${btn('submit','提交推理'+icon('next'),'primary')}</div>`;
}
function judge(){
  const fail=msg=>{
    const area=$('.feedback',main);
    area.textContent=msg;
    area.scrollIntoView({block:'center'});
  };
  if(s.order.length<4)return fail('請先按次序揀晒四件事。');
  if(s.suspect===null)return fail('仲未指認犯案嘅人。');
  if(s.proof.length!==2)return fail('揀兩件證物支持你嘅指控。');
  if(s.order.some((n,i)=>n!==i))return fail('先後次序有出入。'+game.orderHint);
  if(s.suspect!==game.culprit)return fail(game.wrong[s.suspect]);
  if(!samePair(game.proof,s.proof)){
    const missing=game.proof.filter(k=>!s.proof.includes(k));
    return fail('人揀啱咗，但證據未夠。'+join(missing,k=>game.gaps[k]));
  }
  jump('end');
}
function reveal(){
  return `<article class="ending">${heading('CASE CLOSED','真相大白')}
    <div class="panel"><h3>${person(game.culprit)}</h3>
    ${join(game.reveal,([t,p],i)=>`<section><h2><b>${marker(i+1)}</b>${t}</h2><p>${p}</p></section>`)}
    <aside id="after"><h2>後記</h2><p>${game.epilogue}</p>${game.choices?s.ending===null?join(game.choices,([t],i)=>btn('ending '+i,t,'sub')):`<p>${game.choices[s.ending][1]}</p>`:''}</aside></div>
    <div class="actions">${btn('reset',icon('reset')+'重玩','sub')}${btn('home','選擇案件'+icon('next'),'primary')}</div></article>`;
}
let audio,playing=false;
function soundButton(){
  const label=playing?'關閉環境聲':'開啟環境聲';
  return btn('sound',icon(playing?'volume':'mute'),'sound',`title="${label}" aria-label="${label}" aria-pressed="${playing}"`);
}
// Soft rain and distant sustained notes. Audio only starts on an explicit tap.
async function sound(){
  try{
    if(!audio){
      audio=new AudioContext();
      const noise=audio.createBuffer(1,8*audio.sampleRate,audio.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0,v=0;i<data.length;i++){
        v=v*.91+(Math.random()-.5)*.024;
        data[i]=v;
      }
      const rain=audio.createBufferSource();
      rain.buffer=noise; rain.loop=true; rain.connect(audio.destination);rain.start();
      [110,164.81,220.4,261.63,329.63,493.88].forEach((f,i)=>{
        const pad=audio.createOscillator(), gain=audio.createGain();
        const wave=audio.createOscillator(), depth=audio.createGain();
        gain.gain.value=depth.gain.value=.013/(1+i*.58);
        wave.frequency.value=.03+i*.011; wave.connect(depth).connect(gain.gain);
        pad.frequency.value=f; pad.connect(gain).connect(audio.destination);
        pad.start();wave.start();
      });
    }
    if(playing)await audio.suspend();
    else await audio.resume();
    playing=!playing;
    $('.sound').outerHTML=soundButton();
  }catch{show('環境聲','呢個瀏覽器未能播放環境聲，唔影響查案。')}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b)return;
  const [act,k]=b.dataset.do.split(' ');
  switch(act){
    case 'home': location.hash=''; break;
    case 'help': help();break;
    case 'sound': sound();break;
    case 'close': modal.close();break;
    case 'notes': notes();break;
    case 'tab': modal.close();jump(k);break;
    case 'place':s.place=Number(k);render(false);break;
    case 'inspect':inspect(k);break;
    case 'who':s.who=Number(k);render(false);break;
    case 'ask':ask(k);break;
    case 'pair':toggle(pair,k,b,$('[data-do="challenge"]',modal));break;
    case 'look':{
      const box=b.nextElementSibling;
      box.hidden=!box.hidden;
      b.setAttribute('aria-expanded',!box.hidden);
      if(!box.hidden)box.scrollIntoView({block:'nearest'});
      break;
    }
    case 'challenge': answer();break;
    case 'order':
      if(s.order.includes(+k))s.order=s.order.filter(i=>i!==+k);
      else s.order.push(+k);
      render(false);break;
    case 'clear':s.order=[];render(false);break;
    case 'suspect': s.suspect=+k;render(false);break;
    case 'proof':toggle(s.proof,k,b);break;
    case 'submit': judge();break;
    case 'ending': s.ending=+k;render(false);$('#after').scrollIntoView();break;
    case 'reset':show('由頭再玩？',`<p>會清除《${game.title}》嘅進度，其他案件唔受影響。</p><div class="actions">${btn('close','取消','sub')}${btn('restart','確認重玩','primary')}</div>`);break;
    case 'restart':modal.close();s=fresh();render();break;
  }
});
window.addEventListener('hashchange',route);
route();
