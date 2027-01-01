'use strict';
const caseAudio=Object.freeze({
  "buns.partner.m": {
    "subtitle": "畀咗錢，係咪一定要拎走？",
    "src": "audio/case/buns.partner.m.wav"
  },
  "buns.win.m": {
    "subtitle": "第六個包，有人特登留起！",
    "src": "audio/case/buns.win.m.wav"
  },
  "buns.statement.1.0": {
    "subtitle": "部機叫我入幾多個落袋，我就入幾多個。",
    "src": "audio/case/buns.statement.1.0.wav"
  },
  "buns.statement.2.0": {
    "subtitle": "我係畀咗六個嘅錢。張單你哋睇吖。",
    "src": "audio/case/buns.statement.2.0.wav"
  },
  "buns.partner.f": {
    "subtitle": "試吓跟住同一張單，由畀錢睇到出袋。",
    "src": "audio/case/buns.partner.f.wav"
  }
});
function caseVoiceText(slot){
 if(id!=='buns'||!game)return null;
 if(slot==='partner.m')return world.buns.pair[0];
 if(slot==='statement.1.0')return game.people[1].lines[0];
 if(slot==='statement.2.0')return game.people[2].lines[0];
 if(slot==='partner.f')return world.buns.pair[1];
 if(slot==='win.m')return world.buns.win[0];
 return null;
}
function availableCaseVoice(slot,subtitle){
 const key=id+'.'+slot;
 if(!Object.hasOwn(caseAudio,key))return null;
 const row=caseAudio[key];
 return typeof subtitle==='string'&&caseVoiceText(slot)===subtitle&&row.subtitle===subtitle&&row.src==='audio/case/'+key+'.wav'?row:null;
}
function caseVoiceButton(slot,subtitle){
 return availableCaseVoice(slot,subtitle)?btn('casevoice '+slot,icon('volume'),'hear','aria-label="播放廣東話配音" aria-pressed="false"'):'';
}
function updateCaseVoiceButtons(slot=null){
 for(const el of document.querySelectorAll('button[data-do^="casevoice "]')){
  const playing=el.dataset.do==='casevoice '+slot;
  el.setAttribute('aria-pressed',String(playing));
  el.setAttribute('aria-label',playing?'停止配音':'播放廣東話配音');
 }
}
function speakCaseVoice(slot){
 const subtitle=caseVoiceText(slot),row=availableCaseVoice(slot,subtitle);
 if(!row||!prefs.voice)return;
 // Only currently rendered on-screen audio buttons can play; no out-of-scene spoilers.
 const button=Array.from(document.querySelectorAll('button[data-do^="casevoice "]')).find(b=>b.dataset.do==='casevoice '+slot&&b.getClientRects().length);
 if(!button)return;
 if(button.getAttribute('aria-pressed')==='true'){stopVoice();return}
 stopVoice();
 const token=serial;
 const panel=$('#talk');
 if(!modal.open){
   panel.innerHTML='<span></span>'+btn('stop','跳過');
   panel.querySelector('span').textContent=subtitle;panel.hidden=false;
 }
 if(modal.open&&!$('.stopVoice',modal))$('.x',modal).insertAdjacentHTML('beforebegin',btn('stop','跳過','stopVoice'));
 updateCaseVoiceButtons(slot);talking=true;mix(true);voice.src=row.src;
 const done=()=>{if(token===serial)stopVoice()};
 voice.onerror=done;voice.onended=done;voice.play().catch(done);
}
