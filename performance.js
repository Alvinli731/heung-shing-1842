'use strict';
const theme=new Audio(),voice=new Audio();
const artCache={};
function warmArt(){
 const src=assets.accuse(prefs.role);
 if(!artCache[src]){const img=new Image();img.src=src;artCache[src]=img}
}
theme.preload='none';theme.src=assets.music;theme.loop=true;
let bus,ambient,dialogueGain,started=false,serial=0,talking=false;
function attachMixer(){
 if(bus)return;
 try{
  bus=new (window.AudioContext||window.webkitAudioContext)();
  function connect(el){
   const gain=bus.createGain();
   bus.createMediaElementSource(el).connect(gain).connect(bus.destination);return gain;
  }
  ambient=connect(theme);dialogueGain=connect(voice);
 }catch{/* Native media controls still work where Web Audio isn't available. */}
}
function mix(interaction=false){
 if(interaction){started=true;attachMixer();if(bus?.state==='suspended')bus.resume().catch(()=>{})}
 const silent=game&&s.tab==='end'&&s.step===0;
 const m=(silent?0:prefs.music/100)*(talking?.18:.64),v=prefs.voice/100;
 if(ambient)ambient.gain.value=m;else theme.volume=m;
 if(dialogueGain)dialogueGain.gain.value=v;else voice.volume=v;
 if(!m||document.hidden)theme.pause();
 else if(started&&theme.paused)theme.play().catch(()=>{});
}
function stopVoice(){
 document.querySelector('dialog .stopVoice')?.remove();
 serial++;talking=false;voice.onended=voice.onerror=null;voice.pause();updateCaseVoiceButtons();
 const panel=document.querySelector('#talk');
 panel.hidden=true;panel.innerHTML='';mix();
}
function speak(queue){
 stopVoice();if(!prefs.voice)return;
 const token=serial;let index=0;
 function next(){
  if(serial!==token)return;
  if(index===queue.length){stopVoice();return}
  const k=queue[index++],who=tapeCast.findIndex(prefix=>k.startsWith(prefix)&&k.length===prefix.length+1);
  const label=k==='drum'?'綵排錄音':who>=0?game.people[who].name:staff[k[0]][0];
  const panel=$('#talk');
  if(!modal.open){
   panel.innerHTML=`<span><b>${label}</b>　${voices[k]||'一連串鼓聲，最後兩吓拍子唔同。'}</span>${btn('stop','跳過')}`;panel.hidden=false;
  }
  if(modal.open&&!$('.stopVoice',modal))$('.x',modal).insertAdjacentHTML('beforebegin',btn('stop','跳過','stopVoice'));
  talking=true;mix(true);voice.src=assets.line(k);voice.onended=next;
  voice.onerror=()=>{if(token===serial)stopVoice()};
  voice.play().catch(()=>{if(token===serial)stopVoice()});
 }
 next();
}
function soundButton(){
 return btn('sound',icon(prefs.music||prefs.voice?'volume':'mute'),'sound','aria-label="音效設定"');
}
function sound(){
 show('音效設定',`<div class="settings">
 ${join([['music','氣氛音樂'],['voice','廣東話配音']],([x,t])=>`<label>${t}<output>${prefs[x]}%</output><input id="${x}Level" type="range" min="0" max="100" value="${prefs[x]}"></label>`)}
 <p class="muted">《尾班車之後》備有五把 AI 廣東話聲線試聽版。燈會案有綵排鼓聲，《少咗一個菠蘿包》部分口供同偵探對白已加廣東話配音，其他段落保留原有字幕。歡迎試聽並回報發音問題。音樂同語音可以分開關閉。</p>
 <div class="actions">${btn('mute',prefs.music||prefs.voice?'全部靜音':'恢復音效','sub')}${btn('close','完成','primary')}</div></div>`);
 for(const key of ['voice','music']){
  const input=$('#'+key+'Level');
  input.oninput=()=>{prefs[key]=+input.value;input.previousElementSibling.textContent=input.value+'%';
   if(!prefs.voice)stopVoice();mix(true);store.write('hc-office',prefs);$('.sound').outerHTML=soundButton()};
 }
}
function setMute(){
 if(prefs.music||prefs.voice){prefs.last=[prefs.music,prefs.voice];prefs.music=prefs.voice=0}
 else [prefs.music,prefs.voice]=prefs.last||[32,90];
 stopVoice();mix(true);store.write('hc-office',prefs);$('.sound').outerHTML=soundButton();sound();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice();mix()});
document.querySelector('dialog').addEventListener('cancel',stopVoice);
function failure(){
 return `<article class="ending fail"><div class="crime">${cover(id)}<small>CASE FAILED　/　評級 D</small><h1>破案失敗</h1><h2>${world[id].fail||'真兇逍遙法外'}</h2></div>
 <div class="panel"><h3>未能成立嘅指控</h3><p>${s.reason}</p><p class="muted">第 ${s.failed} 次失敗。所有證物、口供同推理選擇已保留。</p>
 <div class="actions">${btn('notes',icon('book')+'翻查記事簿','sub')}${btn('retry','重新推理'+icon('next'),'primary')}</div></div></article>`;
}
function advance(skip=false){
 stopVoice();
 s.step=skip?game.reveal.length+1:s.step+1;render();mix();
 if(id==='tape'&&s.step>game.reveal.length)speak(['kid4','uncle3']);
}
function reveal(){
 const r=s.record.role||prefs.role,frame=s.step-1;
 const caption=id==='tape'?voices[r+'Win']:world[id].win?world[id].win[r==='m'?0:1]:r==='m'?'每一句口供都對得上。落手嗰個，就係你！':'時間同證據都吻合。你仲想點解釋？';
 const skip=btn('skip','直接睇結局','clear');
 if(s.step===0)return `<section class="cutin"><div class="comic"><img width="1672" height="941" alt="${staff[r][0]}指證" src="${assets.accuse(r)}"><div class="rays"></div><strong>${caption}</strong></div><div class="actions">${caseVoiceButton('win.'+r,caption)}${skip}${btn('frame','重現真相'+icon('next'),'primary')}</div></section>`;
 if(frame<game.reveal.length){
  const [title,body]=game.reveal[frame],item=world[id].frames[frame];
  const diagram=exhibit(id,item,true);
  // A document needs its legible entry as well as the crop of its source.
  const view=`<div class="panel-art">${crop(item)}${diagram.startsWith('<svg')?diagram:exhibit(id,item)}</div>`;
  const corroboration=id==='ferry'&&item==='panel'?fieldPlate(id,'callFrame',game):
   id==='cinema'&&item==='edge'?fieldPlate(id,'film',game):'';
  return `<article class="ending strip"><div class="reconstruction">${view}<small>重現真相 · 示意　${marker(s.step)} / ${marker(game.reveal.length)}</small></div>
   <section class="panel"><h2>${title}</h2><p>${body}</p><details class="recheck"><summary>翻查呢幕證物</summary>${game.items[item]?detail(item):exhibit(id,item)}${corroboration?'<div class="art-window"><b>相關片段 · 示意</b>'+corroboration+'</div>':''}</details></section>
   <div class="actions">${skip}${btn('frame',s.step===game.reveal.length?'後記'+icon('next'):'下一幕'+icon('next'),'primary')}</div></article>`;
 }
 return `<article class="ending solution">${heading('CASE CLOSED　/　'+(s.record.score||s.record.grade),'真相大白')}
 <p class="result">${s.record.last}　·　${s.record.wins} 次通關</p>
 <div class="panel"><h3>${person(game.culprit)}</h3>
 ${join(game.reveal,([t,p],i)=>`<section><h2><b>${marker(i+1)}</b>${t}</h2><p>${p}</p></section>`)}
 ${id==='tape'?join([['kid4',2],['uncle3',0]],([audio,i])=>`<div class="response">${face(i)}<p><small>${game.people[i].name}</small>${voices[audio]}</p>${btn('listen '+audio,icon('volume'),'hear','aria-label="重聽"')}</div>`):''}
 <aside id="after"><h2>後記</h2><p>${game.epilogue}</p>${game.choices?s.ending===null?join(game.choices,([t],i)=>btn('ending '+i,t,'sub')):`<p>${game.choices[s.ending][1]}</p>`:''}</aside></div>
 <div class="actions">${btn('rerun','重溫指證','sub')}${btn('reset',icon('reset')+'重玩','sub')}${btn('home','返回事務所'+icon('next'),'primary')}</div></article>`;
}
