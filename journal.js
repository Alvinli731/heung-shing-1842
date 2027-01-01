'use strict';
function collected(k){return (slips[k]?s.doors:s.found).includes(k)}
function search(){
 const w=world[id],place=game.places[s.place],showLight=w.stars<=3||s.lamp;
 const left=Object.keys(game.items).length-s.found.length;
 const next=game.places.findIndex(p=>p.items.some(x=>!collected(x)));
 return `<section class="chapter searchtitle"><div class="kicker">${icon('pin')}${game.location}</div><h1>現場搜證</h1><p>撳現場物件${showLight?'，留意微光。':'。呢度冇微光，可以請搭檔提示。'} 已收集 ${s.found.length} / ${Object.keys(game.items).length} 件證物。</p></section>
 <div class="places">${join(game.places,({name,items},i)=>btn('place '+i,`${name}<small>${items.filter(collected).length} / ${items.length}</small>`,'panel',`aria-pressed="${s.place===i}"`))}</div>
 <div class="sceneart">${scenePicture(id,s.place)}
 ${join(place.items,(k,i)=>{
    const [x,y,width,height]=w.rooms[s.place][i],found=collected(k);
    const label=slips[k]?k.slice(1)+' 號櫃':game.items[k].title;
    return btn('inspect '+k,found?icon('check'):'<i></i>','hit '+(found?'taken':showLight?'light':''),`style="left:clamp(22px,${x}%,100% - 22px);top:clamp(22px,${y}%,100% - 22px);width:${width}%;height:${height}%" aria-label="查看${label}${found?'，已收錄':''}"`);
 })}</div>
 <div class="sceneinfo">${icon('eye')}<p>${place.scene}</p></div>
 <div class="actions">${btn('tab room','返'+game.room+icon('next'),left?'sub':'primary')}${next!==-1&&s.place!==next&&!place.items.some(x=>!collected(x))?btn('place '+next,'去'+game.places[next].name+icon('next'),'primary'):''}</div>`;
}
// Clip the same scene around the physical hotspot, keeping the original aspect ratio.
function crop(k){
 if(k==='notes')k='d24';
 const i=game.places.findIndex(p=>p.items.includes(k));
 if(i<0)return '';
 const [x,y,width,height]=world[id].rooms[i][game.places[i].items.indexOf(k)];
 const [cx,cy,span]=world[id].focus?.[k]||[];
 const z=span??Math.max(25,Math.min(60,Math.max(width,height*.63)*1.22));
 const left=cx??Math.max(0,Math.min(100-z,x-z/2)),top=cy??Math.max(0,Math.min(100-z,y-z/2));
 return `<span class="crop">${scenePicture(id,i,`width:${10000/z}%;left:${-100*left/z}%;top:${-100*top/z}%`)}</span>`;
}
function zoomControl(){
 return btn('zoom','放大證物','zoom','aria-pressed="false"');
}
function detail(k,expand=false){
 const a=game.items[k];
 const diagram=exhibit(id,k);
 const controls=world[id].edition===28?experiment(k):id==='press'&&k==='route'?pressPlayer():id==='tea'&&k==='cam'?btn('compare','只翻轉鏡中倒影','compare','aria-pressed="false"'):
  id==='light'&&k==='spot'?btn('sample',icon('volume')+'重播綵排鼓聲','compare'):'';

 return `<div class="item">${zoomControl()}${diagram}${controls}${a.extra?`<details ${expand?'open':''}><summary>仔細查閱</summary><p>${a.extra}</p>${id==='school'&&k==='splice'?'<small>群組附件 · 裁剪範圍示意</small><div class="fac-art"><div class="art-window">'+fieldPlate(id,'excerpt',game)+'</div></div>':''}</details>`:''}</div>`;
}
function inspect(k){
 stopVoice();
 if(slips[k]){
  if(!s.doors.includes(k))s.doors.push(k);
  if(s.doors.length===3&&!s.found.includes('notes'))s.found.push('notes');
  render(false);
  show(k.slice(1)+' 號櫃',`<div class="item">${zoomControl()}${exhibit(id,k)}</div>
    <div class="stamp">${icon('check')}已抄低 ${s.doors.length} / 3　${s.doors.length===3?'三張便條已合併收錄':'抄齊就可以一齊比對'}</div>${btn('close','收好','primary wide')}`,'evidence');return;
 }
 if(!s.found.includes(k))s.found.push(k);
 render(false);
 show(game.items[k].title,detail(k,true)+`<div class="stamp">${icon('check')}已收錄入記事簿</div>${btn('close','收好','primary wide')}`,'evidence');
}
function hint(){
 const no=++s.hints;
 const more=s.found.length<Object.keys(game.items).length;
 if(more)s.lamp=true;
 const required=pending().map(challenge).find(ch=>lines(speaker(ch.line)).some(([ref])=>ref===ch.line));
 const r=partner();
 let hint=more?'去「'+(game.places.find(p=>p.items.some(k=>!collected(k)))?.name||game.location)+'」撳微光物件。':game.suspectHints[(no-1)%game.suspectHints.length];
 if(!more&&!required)hint=game.orderHint+' '+(game.proofPrompt||proofPrompts[id]);
 if(!more&&required&&no>=3){
   const person=game.people[speaker(required.line)];
   hint=`再聽${person.name}呢句。「${quote(required.line)}」${required.guide} ${required.pair.length===1?"一件就夠。":"搵兩件各自補到一部分嘅證物。"}`;
 }
 const v=id==='tape'?(!s.done.includes('contrary')?'mHint':'fHint'):'';
 save();if(s.tab==='search')render(false);
 show('搭檔提示　'+marker(no),`<div class="partner">${portrait(v?v[0]:r)}<div><small>${staff[v?v[0]:r][0]}</small><p>${v?voices[v]:hint}</p></div></div>${v?`<p>${hint}</p>`:''}
 <p class="muted">已用提示，答啱可得 ${successGrade()} 級，問錯唔扣分。</p>${btn('close','繼續調查','primary wide')}`);
 if(v)speak([v]);
}
function evidenceState(k,ref=null){
 const log=s.log.filter(q=>q.pair.includes(k)),names=[...new Set(log.map(q=>game.people[speaker(q.ref)].name))];
 const used=log.filter(q=>q.success).map(q=>challenge(q.success));
 const doubt=used.some(ch=>ch.doubt?.includes(k)),verified=used.some(ch=>(ch.verify||ch.pair).includes(k));
 const pinned=game.people.filter((p,i)=>s.pins[i]?.includes(k)).map(p=>p.name);
 const current=log.filter(q=>q.ref===ref);
 const usage=current.some(q=>q.success)?'呢句已核對':current.length?'呢句用過，未證實':names.length?'曾質問 '+names.join('、'):'未使用';
 return [usage,doubt?'存在疑點':verified?(current.length&&!current.some(q=>q.success)?'另有口供已核對':'已證實'):'',pinned.length?'已連結 '+pinned.join('、'):''].filter(Boolean).join(' · ');
}
function linkEvidence(k,b){
 const [i,x]=k.split(':');
 const list=s.pins[i]||[];
 s.pins[i]=list.includes(x)?list.filter(t=>t!==x):list.concat(x);
 b.setAttribute('aria-pressed',s.pins[i].includes(x));save();
}
function dossierLog(entries){
 return join(entries,({ref,pair,success,reason},i)=>`<details><summary>${marker(i+1)}　${game.people[speaker(ref)].name} · ${success?'有回應':'未能證實'}</summary><blockquote>${quote(ref)}</blockquote><small>${join(pair,x=>`〔${game.items[x].title}〕`)}</small>${success?dialogue(challenge(success)):(reason||'').replaceAll('&','&amp;').replaceAll('<','&lt;')}</details>`);
}
function notes(mode='items'){
 const i=+mode,personView=Number.isInteger(i);
 const board=mode==='people'||personView;
 let body;
 if(board){
  const who=personView?i:s.who;
  body=`<div class="board">${choosePeople('journal',who)}${join([[0,1],[1,2],[0,2]],([a,b],j)=>`<div class="bond"><span>${game.people[a].name}</span><i></i>${game.bonds[j]}<i></i><span>${game.people[b].name}</span></div>`)}</div>
  <h3>${game.people[who].name} · 口供</h3>
  ${join(lines(who),([ref,line,tag])=>{
   const audio=id==='tape'?(challenge(ref.split(':')[0])?.audio||tapeCast[who]+(+ref.split(':')[1]+1)):null;
   return `<div class="statement"><small>${tag}</small><p>${line}</p>${audio?btn('listen '+audio,icon('volume'),'hear','aria-label="重聽口供"'):caseVoiceButton('statement.'+ref.replace(':','.'),line)}</div>`;
  })}
  ${!pending().length&&s.found.length===Object.keys(game.items).length?`<h3>時間線</h3><p>${game.timeline[who]}</p>`:''}
  <h3>連結證物</h3><p>撳一下記低你認為同佢有關嘅證物，再撳解除。</p>
  <div class="links">${join(s.found,x=>btn('link '+who+':'+x,game.items[x].title,'sub',`aria-pressed="${!!s.pins[who]?.includes(x)}"`))}</div>
  <h3>歷次質問</h3>${dossierLog(s.log.filter(q=>speaker(q.ref)===who||challenge(q.success)?.responses.some(([p])=>p===who)))||'未有記錄'}`;
 }else if(mode==='log'){
  body=`<h3>${game.question}</h3><p>${game.intro}</p>
  <h3>自己筆記</h3><textarea aria-label="自己筆記" maxlength="3500" placeholder="記低時間、人物同你嘅推測…"></textarea>
  <h3>調查時間線</h3>${dossierLog(s.log)||'未有質問記錄'}`;
 }else{
  body=`<h3>${game.question}</h3><p>已收集 ${s.found.length} / ${Object.keys(game.items).length}</p>
  ${s.doors.length&&!s.found.includes('notes')?join(s.doors,k=>`<p>${k.slice(1)} 號櫃　${slips[k]}</p>`):''}
  ${join(s.found,k=>`<details><summary class="entry">${crop(k)}<span>${game.items[k].title}<small>${evidenceState(k)}</small></span></summary>${detail(k,true)}</details>`)||'<p>直接撳場景物件搜證。</p>'}`;
 }
 show('偵探記事簿',`<div class="notetabs">${join([['items','證物簿'],['people','人物關係'],['log','推理筆記']],([x,t])=>btn('journal '+x,t,(board?'people':mode)===x?'current':''))}</div><div class="notes">${body}</div>`,'journal');
 const ta=$('textarea',modal);
 if(ta){ta.value=s.memo;ta.oninput=()=>{s.memo=ta.value;save()}}
}

// Manual stepping keeps each hand-off available even with reduced motion.
const pressActions=['抽白紙','移到窗邊','按印','提起','窗邊交畀柱邊','接紙','按印','提起','柱邊交畀門邊','接紙','按印','提起','入盒'];
function pressPlayer(){
 return `<section class="paper-run" data-frame="0">
  <strong>跟住一張飛 · 逐格示意</strong>
  <p>金邊追蹤同一張紙，下面記低每個位落印幾多次。灰格代表印痕，睇唔清印文。</p>
  <div class="paper-shot">${fieldPlate('press','track',cases.press,0)}</div>
  <div class="paper-nav">${btn('paper -1','上格','sub','disabled')}<output>1 / 13　抽白紙</output>${btn('paper 1','下格','sub')}</div>
 </section>`;
}
function stepPaper(b,delta){
 const player=b.closest('.paper-run');
 const i=Number(player.dataset.frame)+delta;
 if(!pressActions[i])return;
 player.dataset.frame=i;
 player.querySelector('.paper-shot').innerHTML=fieldPlate('press','track',cases.press,i);
 player.querySelector('output').textContent=(i+1)+' / '+pressActions.length+'　'+pressActions[i];
 const [prev,next]=player.querySelectorAll('button');
 prev.disabled=i===0;next.disabled=i===pressActions.length-1;
}
