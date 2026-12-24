'use strict';
const ids=Object.keys(world),cache={};
let persistent=true;
const store={
 read(k){try{return JSON.parse(localStorage.getItem(k))}catch{persistent=false;return null}},
 write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{persistent=false}}
};
const prefs={role:'m',music:32,voice:90,...store.read('hc-office')};
const key=k=>'hc-office-v1-'+k;
function fresh(record=null){
 return {tab:'start',found:[],doors:[],done:[],log:[],pins:{},memo:'',place:0,who:0,order:[],suspect:null,
  proof:[],ending:null,choice:null,failed:0,hints:0,record,step:0,started:false};
}
function read(k){
 if(cache[k])return cache[k];
 let a=store.read(key(k));
 if(!a){
  const old=store.read('hc-trial-v1-'+k);
  if(old&&world[k].old!==undefined&&old.found){
   a={...fresh(),...old,started:true,place:0};
   if(k==='school'){
    const merged={manual:'splice',clip:'splice',reply:'score'};
    for(const fld of ['found','proof'])a[fld]=[...new Set(a[fld].map(x=>merged[x]||x))];
   }
   if(a.tab==='end'){a.record={grade:'舊版',wins:1,last:'三案版通關'};a.step=99}
   for(const cid of a.done){
    const ch=cases[k].challenges.find(c=>c.id===cid);
    if(ch)a.log.push({ref:ch.line,pair:ch.pair,success:cid});
   }
   store.write(key(k),a);
  }
 }
 return cache[k]=a||fresh();
}
function save(){
 if(!game)return;
 s.started=true; cache[id]=s;store.write(key(id),s);
}
const completed=()=>ids.filter(k=>read(k).record).length;
const completedMain=()=>ids.filter(k=>!world[k].tutorial&&read(k).record).length;
const unlocked=k=>read(k).started||!!read(k).record||completedMain()>=world[k].unlock;
const partner=()=>prefs.role==='f'?'m':'f';
const recommend=()=>ids.find(k=>unlocked(k)&&read(k).started&&read(k).tab!=='end')||ids.find(k=>unlocked(k)&&!read(k).record)||'quick';
let selected;
function portrait(r){return `<span aria-hidden="true" class="portrait ${r}"></span>`}
function face(i){
 const w=world[id];
 return `<span class="face" aria-hidden="true" style="${w.sheet!==undefined?'background-image:url(art/more.webp);background-size:300% 400%;':''}background-position:${i*50}% ${w.sheet!==undefined?w.sheet*100/3:w.old*50}%"></span>`;
}
function cover(k){
 const n=world[k].sheet;
 return `<span class="cover" aria-hidden="true">${n===undefined?`<img src="art/${k}.webp" alt="">`:`<span style="background-position:${n%2*100}% ${Math.floor(n/2)*100}%"></span>`}</span>`;
}
function atlas(){
 let lines='',controls='';
 for(const k of ids){
  if(world[k].tutorial)continue;
  const {geo:[lon,lat],label:[u,v],district}=world[k];
  const x=(lon-113.8)/.66*100,y=(22.60-lat)/.48*100;
  const lock=!unlocked(k),state=k===selected?'chosen':lock?'sealed':'';
  lines+=`<g class="${state}"><path d="M${x} ${y} L${u} ${v}"/><ellipse cx="${x}" cy="${y}" rx="1" ry="1.7"/></g>`;
  controls+=btn('select '+k,`${lock?icon('lock'):read(k).record?icon('check'):icon('pin')}${district}`,`tag ${state} ${lock?'dim':''}`,`style="left:${u}%;top:${v}%" aria-pressed="${selected===k}" aria-label="${district}・${cases[k].title}${lock?' 待解鎖':''}"`);
 }
 return `<div class="atlas" aria-label="香港案件地圖"><span class="north">N<i></i></span><span class="area nt">新 界</span><span class="area kl">九龍</span><span class="area hk">港島</span><span class="area la">大嶼山</span>
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${controls}</div>`;
}
function difficulty(k){
 const n=world[k].stars;
 return `<div class="rating"><span aria-label="${n} 星">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>${ranks[n]} <em></em>${icon('clock')}${world[k].duration||minutes[n]} 分鐘</div>`;
}
function status(k){
 const a=read(k);
 return !unlocked(k)?`待解鎖 · 完成 ${world[k].unlock} 案後開放`:a.started&&a.tab!=='end'?`調查中 · ${a.found.length} 件證物${a.record?' · 最佳 '+a.record.grade:''}`:a.record?`${a.record.last} · 最佳 ${a.record.grade} · ${a.record.wins} 次通關`:'未調查';
}
function dossier(k){
 const a=read(k),b=cases[k],w=world[k],open=unlocked(k);
 return `<article class="dossier">
 <div class="poster">${cover(k)}<div class="caseNo">${w.tutorial?'序章　·　新手練習':'FILE　'+marker(ids.indexOf(k))}</div><div class="map">${icon('pin')}${w.region} · ${w.district}　${b.location}</div></div>
 <div class="blurb"><h2>${b.title}</h2>${difficulty(k)}<p>${b.hook}</p>
 <div class="record">${status(k)}</div>
 ${btn('open '+k,open?((a.tab==='end'?'重溫結局':a.started?'繼續調查':'開始調查')+icon('next')):icon('lock')+'待解鎖','primary wide',open?'':'disabled')}</div></article>`;
}
function files(){
 show('案件檔案　'+completed()+' / '+ids.length,`<div class="list">${join(ids,k=>btn('file '+k,cover(k)+`<span><small>${world[k].district} · ${cases[k].location}</small><h3>${cases[k].title}</h3>${difficulty(k)}<small>${status(k)}</small></span>${icon('right')}`))}</div><p class="muted">每宗案獨立自動存檔。重玩會保留通關紀錄。首十案免費，現有八宗案。</p>`);
}
function office(){
 if(!selected)selected=recommend();
 const n=completed(),other=partner();
 const lines=other==='f'?['第一單委託到喇。你聽口供，我對時間。','你搵破綻，我查記錄。張地圖又多咗個地方。','八份報告交齊。喂，凍奶茶定熱啡？']:['第一晚拍檔。你查時間，我聽口供。','你支筆借我吖。上次記低嗰句，真係有用。','八宗案，一個好拍檔。今餐我請。'];
 return `<section class="hero"><div class="inner"><div class="office-name">香城私家偵探事務所</div>
 <h1>香城<span>私家偵探</span></h1>
 <p>${staff[other][0]}<i>「${lines[n===ids.length?2:n?1:0]}」</i></p>
 <div class="role-caption">選擇你嘅身份<span></span></div>
 <div class="roles">${join(['m','f'],r=>btn('role '+r,portrait(r)+`<span>${staff[r][0]}<small>${staff[r][1]}</small></span>`+icon('check'),'role',`aria-pressed="${prefs.role===r}" title="${staff[r][2]}"`))}</div></div></section>
 <div class="work"><section class="quickStart"><div><small>新手練習　·　★　2–3 分鐘</small><h2>${cases.quick.title}</h2><p>一個場景，三件證物，直接拆穿口供。</p></div>${btn('open quick',read('quick').tab==='end'?'重溫':read('quick').started?'繼續':'開始'+icon('next'),'primary')}</section><div class="sectionhead"><h2>${icon('map')}案件地圖</h2><small>已破案　<b>${marker(n)}</b> / ${marker(ids.length)}</small>${btn('files','全部檔案'+icon('right'))}</div>
 <div class="spread"><section class="chart">${atlas()}<div class="legend"><span>可調查</span><span>待解鎖</span><small>西貢、大埔待解鎖</small></div></section>${dossier(selected)}</div>
 <footer>人物、案件及案發場所純屬虛構　·　地圖依據 Natural Earth<br>進度儲存喺目前瀏覽器　·　<a href="three/">三案舊版</a>　·　<a href="classic/">香城中學原版</a></footer></div>`;
}
function selectCase(k,focus=true){
 selected=k; render(false);
 if(focus&&matchMedia('(max-width:760px)').matches)$('.dossier').scrollIntoView({block:'nearest'});
}
