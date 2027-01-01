'use strict';
const $ = (s,root=document) => root.querySelector(s);
const main=$('main'), bar=$('#bar'), modal=$('dialog');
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
Object.assign(icons,{
 map:'<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
 bulb:'<path d="M9 18c0-5-4-4-4-9a7 7 0 1 1 14 0c0 5-4 4-4 9ZM10 21h4"/>'
});
let game,id,s,question,pair=[];
const pending=()=>game.required.filter(k=>!s.done.includes(k));
function route(){
 modal.close(); stopVoice();
 id=location.hash.slice(1);
 game=!introStep&&ids.includes(id)&&unlocked(id)?cases[id]:null;
 if(game){s=read(id);store.write('hc-last-v1',id);selected=world[id].zone}
 else if(id&&!introStep){history.replaceState(null,'',location.pathname+location.search)}
 render();mix();
}
function jump(tab){
 stopVoice();s.tab=tab;render();mix();
}
// Rebuilding a view detaches its focused button, including the opener of a modal.
let dialogOrigin;
function restoreAction(action){
 if(action)document.querySelector('button[data-do="'+CSS.escape(action)+'"]')?.focus({preventScroll:true});
}
modal.addEventListener('close',()=>{
 if(modal.open)return;
 if(document.activeElement===document.body)restoreAction(dialogOrigin);
 dialogOrigin=null;
});
function render(top=true){
 const focusAction=document.activeElement?.dataset.do;
 save();
 if(game&&s.tab==='report')warmArt();
 document.title=`${game?game.title:introStep?'序章':'事務所'}｜香城私家偵探`;
 document.body.className=game?'playing':introStep?'home onboarding':'home';
 const head=game?btn('home',icon('back')+`<span>${game.title}</span>`,'back','aria-label="返回事務所"'):`<div class="brand"><img src="art/mark.svg" alt="">香城私家偵探</div>`;
 bar.innerHTML=head+`<div class="tools">${game?btn('notes',icon('folder')+'記事簿')+(!['fail','end'].includes(s.tab)?btn('hint',icon('bulb')+'<span>提示</span>','help','aria-label="搭檔提示"'):'') :introStep?'':btn('files',icon('folder')+'<span>案件檔案</span>','help','aria-label="案件檔案"')}
 ${btn('help',icon('book')+'<span>玩法指南</span>','help','aria-label="玩法指南"')}<i></i>${soundButton()}</div>`;
 if(!game)main.innerHTML=introStep==='choose'?chooseIntro():introStep==='commission'?commission():office();
 else{
   const tabs=[['room','room','口供室'],['search','search','現場搜證'],['report','pen','結案']];
   const nav=['start','end','fail'].includes(s.tab)?'':`<nav>${join(tabs,([key,ic,label])=>btn('tab '+key,icon(ic)+label,key===s.tab?'active':'',key===s.tab?'aria-current=page':''))}</nav>`;
   main.innerHTML=nav+({start:opening,room,search,report,end:reveal,fail:failure})[s.tab]();
 }
 if(!game&&!introStep)observeCovers(main);
 if(!persistent)main.insertAdjacentHTML('afterbegin','<p role="alert">瀏覽器未開放儲存，重新載入會失去進度。</p>');
 if(!top&&!modal.open)restoreAction(focusAction);
 if(top){window.scrollTo(0,0);main.focus({preventScroll:true})}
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
    ['聽口供','程朗擅長搵矛盾，沈澄負責查證。揀一個做主角，另一個會成為搭檔。先聽齊三個人喺同一間房講嘅口供。'],
    ['去現場搜證','揀地點，直接撳畫面上嘅實物。三星或以下有微光，高難度可以用提示幫手。證物同口供都會記入筆記，隨時可以翻查。'],
    ['返房質問','揀人，再揀一句原話。入門案用一件證物就可以問。見到「要兩件」時，諗吓兩份資料點樣互相補足。問錯可以換，留意改口同插話。'],
    ['還原真相','查齊證物、問清楚關鍵口供，指認犯案人同兩件證物。除咗唱片練習，其他案件仲要重組時間線。']
  ],([title,line],i)=>`<section><b>${marker(i+1)}</b><div><h3>${title}</h3><p>${line}</p></div></section>`)}</div>
  <p class="muted">${persistent?'每宗案獨立存檔。區內自由揀案，完成指定數量就會開放下一區。重玩同一案只計一次。問錯唔扣分。首次推理成功係 S，用過提示係 A。失敗後再破案係 B，兼用提示係 C。':'瀏覽器未開放儲存。進度只會保留到關閉或重新載入網頁。'}</p>
  ${game?btn('reset',icon('reset')+'由頭再玩呢一案','sub'):btn('close','知道喇','primary wide')}`);
}
function person(i){
  const p=game.people[i];
  return `${face(i)}<span class="name">${p.name}<small>${p.role}</small></span>`;
}
function opening(){
 const r=partner(),v=id==='tape';
 return `<section class="banner">${cover(id)}<div class="map">${icon('pin')}${game.location} · ${game.room}</div><h1>${game.title}</h1><p>${game.intro}</p></section>
 <div class="partner">${portrait(r)}<div><small>${staff[r][0]}　·　${staff[r][1]}</small><p>${v?voices[r+'Intro']:world[id].pair[r==='m'?0:1]}</p></div>${v?btn('listen intro',icon('volume')+'聽口供','listen'):caseVoiceButton('partner.'+r,world[id].pair[r==='m'?0:1])}</div>
 <div class="witnesses">${join(game.people,(p,i)=>`<section class="panel"><h3>${person(i)}${v?btn('listen '+tapeCast[i],icon('volume'),'hear',`aria-label="重聽${p.name}口供"`):''}</h3>${join(p.lines,(line,j)=>`<p>「${line}」${caseVoiceButton('statement.'+i+'.'+j,line)}</p>`)}</section>`)}</div>
 ${world[id].skill?'<div class="lesson">入門練習　·　'+world[id].skill+'　｜　揀一句口供，用一件證物指出矛盾。結案要兩件，證明邊個做過。</div>':v?'<div class="lesson">案件提示　·　先撳三道櫃門，再去收銀枱。返試音室揀一句原話，睇清楚要一件定兩件。只有便條受真假規則限制。</div>':''}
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
    if(!ch)continue;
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
    <p>三個人都喺度。先揀人，再揀一句原話。${world[id].stars===1?"搵一件同佢講法有出入嘅證物。":"每句旁邊會寫明要幾多件證物。"}</p></section>
    <div class="progress">證物 ${s.found.length} / ${Object.keys(game.items).length}　·　關鍵口供　${game.required.length-pending().length} / ${game.required.length}　·　${pending().length?game.need:'關鍵口供已齊。'}</div>
    ${choosePeople('who',s.who)}
    <section class="panel quotes"><h2>${p.name}嘅口供</h2>
    ${join(lines(s.who),([ref,line,source])=>btn('ask '+ref,`<span><small>${source} · ${needed(ref)===1?'要一件':'要兩件'}${s.log.some(q=>q.ref===ref&&q.success)?' · 已核對':s.log.some(q=>q.ref===ref)?' · 問過':''}</small>「${line}」</span>${icon('right')}`,'quote')+caseVoiceButton('statement.'+ref.replace(':','.'),line))}</section>
    <div class="actions">${btn('tab search',icon('search')+'去搜證','sub')}${btn('tab report','整理推理'+icon('next'),'sub')}</div>`;
}
function dialogue(ch){
  const extra=id==='ferry'&&ch.id==='eye'?'<div class="art-window"><small>孫仔視像 · 連續畫面示意</small>'+fieldPlate(id,'callFrame',game)+'</div>':'';
  return `<p class="why"><small>${id==='tape'?'物證比對':staff[prefs.role][0]}</small>${ch.why}</p>${join(ch.responses,([i,line])=>`<div class="response">${face(i)}<p><small>${game.people[i].name}${i!==speaker(ch.line)?' · 插話':''}</small>${line}</p></div>`)}${extra}`;
}
function picker(arr,action){
  return `<div class="picker">${join(s.found,k=>`<div class="pick">
    ${btn(action+' '+k,`<span>${icon('check')}</span><div>${game.items[k].title}<small data-usage="${k}">${evidenceState(k,action==="pair"?question:null)}</small></div>`,'',`aria-pressed="${arr.includes(k)}"`)}
    ${btn('look '+k,icon('eye'),'look',`aria-label="翻查${game.items[k].title}" aria-expanded="false"`)}
    <div hidden>${detail(k)}</div></div>`)}</div>`;
}
function feedback(){return `<p role="status" class="feedback"></p>`}
// Question requirements are independent of the two exhibits at the verdict.
function needed(ref){
  return game.challenges.find(q=>q.line===ref)?.pair.length ?? (world[id].stars<=2?1:2);
}
function ask(ref){
  question=ref;pair=[];
  const n=needed(ref),count=n===1?'一件':'兩件';
  const q=game.challenges.find(c=>c.line===ref);
  const past=s.log.filter(entry=>entry.ref===ref&&entry.reason);
  const history=past.length?`<details class="past"><summary>呢句試過嘅證物（${past.length}）</summary>
    ${join(past,e=>`<p>${join(e.pair,k=>'〔'+game.items[k].title+'〕')}</p>`)}
    ${n===2?'配對未夠力，唔代表兩件都冇用。':''}</details>`:'';
  const guide=q?.guide||(n===1?'有冇直接同呢句相反嘅紀錄？':'兩件資料加埋，有冇推翻到呢句？');
  show('質問'+game.people[speaker(ref)].name,`<blockquote>「${quote(ref)}」</blockquote>
    <p class="brief"><b>要${count}證物</b>　${guide}</p>${history}`+
    (s.found.length<n?`<p>仲差 ${n-s.found.length} 件先夠數。</p>${btn('tab search','去現場搜證','primary')}`:
    `<p class="muted">撳眼睛翻查。${n===1?'撳另一件就可以換。':'再撳已揀嘅證物可以取消。'}</p>${picker(pair,'pair')}
    <div class="sticky">${feedback()}${btn('challenge','提出質疑　0 / '+n,'primary wide','disabled')}</div>`),'cross');
}
function syncQuestion(submit){
  const n=needed(question);
  // Old logs may reflect different scripts and evidence requirements.
  const repeat=!matchInterview(question,pair)&&s.log.find(e=>e.ref===question&&e.reason&&samePair(e.pair,pair));
  submit.disabled=pair.length!==n||!!repeat;
  submit.textContent=(repeat?(n===1?'呢件問過喇':'問過呢個組合'):'提出質疑')+'　'+pair.length+' / '+n;
  $('.feedback',modal).textContent=repeat?repeat.reason:'';
}
function successGrade(){return s.failed?(s.hints?'C':'B'):(s.hints?'A':'S')}
function samePair(a,b){return a.length===b.length && a.every(k=>b.includes(k))}
function matchInterview(ref,selected){
  return game.challenges.find(q=>q.line===ref&&[q.pair,...(q.alternatives||[])].some(items=>samePair(items,selected)));
}
function answer(){
  if(pair.length!==needed(question)||!pair.every(k=>s.found.includes(k)))return;
  const ch=matchInterview(question,pair);
  const p=game.people[speaker(question)];
  const entry={ref:question,pair:[...pair],success:ch?.id||null};
  if(!ch){
    const q=game.challenges.find(c=>c.line===question);
    entry.reason=(pair.length===1&&q?.near?.[pair[0]])||q?.gap||p.miss;
    s.log.push(entry);save();
    for(const label of modal.querySelectorAll('[data-usage]')){
      label.textContent=evidenceState(label.dataset.usage,question);
    }
    const submit=$('[data-do="challenge"]',modal);
    const keyboard=submit.matches(':focus-visible');
    syncQuestion(submit);
    if(keyboard)modal.querySelector('.pick button[aria-pressed="true"]')?.focus();
    return;
  }
  s.log.push(entry);
  const old=s.done.includes(ch.id);
  if(!old)s.done.push(ch.id);
  render(false);

  show(old?'重溫對話':'同場回應',`<blockquote>${p.name}：「${quote(question)}」</blockquote>
    ${dialogue(ch)}<p class="muted">新舊口供都保留喺口供室同記事簿。</p>${world[id].tutorial&&!pending().length&&s.found.length===Object.keys(game.items).length?btn('tab report','直接結案'+icon('next'),'primary wide'):btn('close','繼續調查','primary wide')}`);
  if(ch.audio)speak([ch.audio]);
}
function toggle(arr,k,b,submit){
  const chosen=arr.includes(k);
  const msg=$('.feedback',b.closest('.sheet')||main);
  if(submit&&needed(question)===1&&!chosen&&arr.length){
    $('.pick button[aria-pressed="true"]',modal).setAttribute('aria-pressed','false');
    arr.length=0;
  }
  if(!chosen && arr.length===2){
    msg.textContent='已經揀咗兩件。撳已揀嘅證物取消，再揀過。';
    return;
  }
  msg.textContent='';
  if(chosen)arr.splice(arr.indexOf(k),1);
  else arr.push(k);
  b.setAttribute('aria-pressed',!chosen);
  if(submit)syncQuestion(submit);
  else save();
}
function eventOrder(){
 if(!s.shuffle||s.shuffle.length!==game.events.length){
  const a=game.events.map((_,i)=>i);
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
  }
  if(a.every((v,i)=>v===i))a.reverse();
  s.shuffle=a;save();
 }
 return s.shuffle;
}
function report(){
  const left=Object.keys(game.items).length-s.found.length;
  const unfinished=game.required.some(k=>!s.done.includes(k));
  const title=`<section class="chapter"><div class="kicker">${game.title}</div><h1>結案推理</h1></section>`;
  if(left||unfinished){
    return title+`<section class="panel lock"><h2>${game.question}</h2>
      <p>交答案之前，仲有以下資料要補返。</p>
      ${left?`<p>現場仲有 ${left} 件證物未睇。</p>${btn('tab search','繼續搜證'+icon('next'),'sub')}`:''}
      ${unfinished?`<p>${game.need}</p>${btn('tab room','返'+game.room+icon('next'),'sub')}`:''}</section>`;
  }
  return title+(game.events.length?`<section class="panel step"><h2><b>01</b>還原經過</h2><p>依時間順序撳晒 ${game.events.length} 件事。再撳一次可以取消。</p>
    <div class="order">${join(eventOrder(),i=>btn('order '+i,`<span>${s.order.includes(i)?s.order.indexOf(i)+1:''}</span>${game.events[i]}`,'',`aria-pressed="${s.order.includes(i)}"`))}</div>
    ${btn('clear',icon('reset')+'重新排序','clear')}</section>`:'')+`
    ${game.choice?'<section class="panel step"><h2>'+game.choice.title+'</h2><div class="choices">'+join(game.choice.options,n=>btn('choice '+n,n+' 號櫃','sub','aria-pressed="'+(s.choice===n)+'"'))+'</div></section>':''}
    <section class="panel step"><h2><b>${game.events.length?'02':'01'}</b>${game.question}</h2>${choosePeople('suspect',s.suspect)}</section>
    <section class="panel step"><h2><b>${game.events.length?'03':'02'}</b>支持指控嘅證物 · 揀兩件</h2><p>${game.proofPrompt||proofPrompts[id]}再撳已揀嘅證物可以取消。</p>${picker(s.proof,'proof')}</section>
    <p class="muted grade-preview">今次答啱可得 ${successGrade()} 級。答錯可保留證物再試，重玩保留最佳成績。</p>
    <div class="submit">${feedback()}${btn('submit','提交推理'+icon('next'),'primary')}</div>`;
}
function judge(){
  const incomplete=msg=>{
    const area=$('.feedback',main);
    area.textContent=msg;
    area.scrollIntoView({block:'center'});
  };
  if(s.order.length<game.events.length)return incomplete('請先按次序揀晒啲事件。');
  if(game.choice&&s.choice===null)return incomplete('仲未揀櫃號。');
  if(s.suspect===null)return incomplete('仲未指認犯案嘅人。');
  if(s.proof.length!==2)return incomplete('揀兩件證物支持你嘅指控。');
  const fail=msg=>{s.reason=msg;s.failed++;jump('fail')};
  if(game.choice&&s.choice!==game.choice.answer)return fail(game.choice.hint);
  if(s.order.some((n,i)=>n!==i))return fail('先後次序有出入。'+game.orderHint);
  if(s.suspect!==game.culprit)return fail(game.wrong[s.suspect]);
  if(![game.proof,...(game.proofAlternatives||[])].some(keys=>samePair(keys,s.proof))){
    const missing=game.proof.filter((k,i)=>![game.proof,...(game.proofAlternatives||[])].some(p=>s.proof.includes(p[i])));
    return fail('人揀啱咗，但證據未夠。'+join(missing,k=>game.gaps[k]));
  }
  const grade=successGrade();
  const last=(s.failed?'重試 '+s.failed+' 次成功':'首次成功')+(s.hints?' · 用過提示':' · 無提示');
  const best=s.record&&'SABC'.includes(s.record.grade)&&'SABC'.indexOf(grade)>'SABC'.indexOf(s.record.grade)?s.record.grade:grade;
  s.record={last,grade:best,score:grade,wins:(s.record?.wins||0)+1,role:prefs.role};
  syncRegions();s.step=0;jump('end');if(id==='tape')speak([prefs.role+'Win']);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do],.land[data-do]');
  if(!b)return;
  const [act,k]=b.dataset.do.split(' ');
  if(!modal.open)dialogOrigin=b.dataset.do;
  if(['sound','files','help','ask','reset'].includes(act))stopVoice();
  if(!['mute','sound','stop','close'].includes(act))mix(true);
  switch(act){
    case 'choose-intro':
      if(!['m','f'].includes(k))break;
      prefs.role=k;if(!replayIntro){prefs.introRoleChosen=true;store.write('hc-office',prefs)}introStep='commission';render();break;
    case 'back-intro':introStep='choose';if(!replayIntro){prefs.introRoleChosen=false;store.write('hc-office',prefs)}render();break;
    case 'skip-intro':
    case 'accept-intro':
      prefs.introDone=true;prefs.introRoleChosen=false;store.write('hc-office',prefs);
      introStep=null;replayIntro=false;replayRole=null;history.pushState(null,'',act==='accept-intro'?'#quick':location.pathname+location.search);route();break;
    case 'replay-intro':replayRole=prefs.role;replayIntro=true;introStep='choose';render();break;
    case 'cancel-intro':if(replayRole)prefs.role=replayRole;introStep=null;replayIntro=false;replayRole=null;route();break;
    case 'change-role':changeRole();break;
    case 'role':prefs.role=k;store.write('hc-office',prefs);modal.close();render(false);break;
    case 'files':files();break;
    case 'back-files':files(true);break;
    case 'land':
    case 'prerequisite':
    case 'zone':selectZone(k,b);break;
    case 'to-map':{
      const choice=$('.region-card[aria-pressed=true]');
      choice.focus({preventScroll:true});
      $('.area-browser').scrollIntoView({block:'start'});break;
    }
    case 'experiment':stepExperiment(b,Number(k));break;
    case 'paper':stepPaper(b,Number(k));break;
    case 'zoom':{
      const large=b.closest('.item').classList.toggle('large');
      b.setAttribute('aria-pressed',large);
      b.textContent=large?'還原大小':'放大證物';
      const pane=b.closest('.item').querySelector('.art-window');
      if(pane){
        pane.scrollLeft=0;
        const pan=large&&pane.scrollWidth>pane.clientWidth+1;
        pane.parentElement.classList.toggle('can-pan',pan);
        if(pan){
          pane.removeAttribute('aria-hidden');
          pane.parentElement.removeAttribute('aria-hidden');
          pane.setAttribute('tabindex','0');
          pane.setAttribute('aria-label','放大圖解，可左右捲動');
        }else{
          pane.parentElement.setAttribute('aria-hidden','true');
          pane.removeAttribute('tabindex');
        }
      }
      b.scrollIntoView({block:'nearest'});break;
    }
    case 'select':selectCase(k);break;
    case 'file':selectCase(k,true);break;
    case 'open':
      if(!unlocked(k))break;
      history.pushState(null,'','#'+k);route();
      if(k==='tape'&&s.tab==='start')speak(openingAudio);break;
    case 'hint':stopVoice();hint();break;
    case 'compare':{
      const art=b.previousElementSibling;
      const flipped=art.classList.toggle('flipped');
      b.setAttribute('aria-pressed',flipped);
      b.textContent=flipped?'還原倒影':'只翻轉鏡中倒影';break;
    }
    case 'sample':speak(['drum']);break;
    case 'casevoice':speakCaseVoice(k);break;
    case 'listen':speak(k==='intro'?openingAudio:voices[k]?[k]:[k+'1',k+'2']);break;
    case 'stop':stopVoice();break;
    case 'mute':setMute();break;
    case 'journal':notes(k);break;
    case 'link':linkEvidence(k,b);break;
    case 'choice':s.choice=+k;render(false);break;
    case 'retry':jump('report');break;
    case 'frame':advance();break;
    case 'skip':advance(true);break;
    case 'rerun':s.step=0;render();mix();if(id==='tape')speak([(s.record.role||prefs.role)+'Win']);break;
    case 'home': if(s.tab==='end')selected=null;location.hash=''; break;
    case 'help': help();break;
    case 'sound': sound();break;
    case 'close': stopVoice();modal.close();break;
    case 'notes': stopVoice();notes();break;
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
    case 'reset':show('由頭再玩？',`<p>會清除《${game.title}》嘅進度，通關紀錄同其他案件唔受影響。</p><div class="actions">${btn('close','取消','sub')}${btn('restart','確認重玩','primary')}</div>`);break;
    case 'restart':modal.close();s=fresh(s.record);jump("start");if(id==="tape")speak(openingAudio);break;
  }
});
window.addEventListener('hashchange',route);
route();
