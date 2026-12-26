'use strict';
const cache=Object.create(null);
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
 const prev=store.read(key(k));
 const legacy=!prev&&world[k].old!==undefined&&store.read('hc-trial-v1-'+k);
 const src=prev||legacy;
 const c=cases[k];
 if(!src||!Array.isArray(src.found))return cache[k]=fresh();
 const a={...fresh(),...src};
 if(legacy){
  a.started=true;
  if(a.tab==='end'){
   a.record={grade:a.grade||'舊版',wins:1,last:'三案版通關',...a.record};
   a.step=c.reveal.length+1;
  }
  for(const cid of a.done){
   const ch=c.challenges.find(q=>q.id===cid);
   if(ch&&!a.log.some(q=>q.success===cid))a.log.push({ref:ch.line,pair:ch.pair,success:cid});
  }
 }
 if(!c.places[a.place])a.place=c.places.length-1;
 if(k==='school'){
  const remap={manual:'splice',clip:'splice',reply:'score'};
  const migrate=list=>[...new Set(list.map(x=>remap[x]||x))];
  a.found=migrate(a.found);
  a.proof=migrate(a.proof);
  for(const i of Object.keys(a.pins))a.pins[i]=migrate(a.pins[i]);
  for(const q of a.log)q.pair=migrate(q.pair);
 }
 if(legacy)store.write(key(k),a);
 return cache[k]=a;
}
function save(){
 if(!game)return;
 s.started=true;cache[id]=s;store.write(key(id),s);
}
syncRegions();
const partner=()=>prefs.role==='f'?'m':'f';
// Existing investigations keep their selected detective and all progress.
let introStep=prefs.introDone||ids.some(k=>read(k).started||read(k).record)?null:prefs.introRoleChosen?'commission':'choose';
let replayIntro=false,replayRole=null;
function chooseIntro(){
 return `<section class="prologue-entry"><div class="entry-head"><div class="office-name">香城私家偵探事務所</div><h1>由你揭開真相</h1><p>選擇主角，另一位將成為你嘅拍檔。</p></div>
 <div class="entry-roles">${join(['m','f'],r=>btn('choose-intro '+r,`<span class="entry-art ${r}" aria-hidden="true"></span><span class="entry-copy"><small>${r==='m'?'DETECTIVE 01 · 男偵探':'DETECTIVE 02 · 女偵探'}</small><strong>${staff[r][0]}</strong><span>${staff[r][2]}</span><span class="entry-select">選擇 ${icon('next')}</span></span>`,'entry-role',`aria-label="選擇${staff[r][0]}，${r==='m'?'男偵探':'女偵探'}"`))}</div>
 <p class="entry-note">兩位角色都可以調查所有案件，玩法及難度相同。</p>${replayIntro?btn('cancel-intro','返回事務所','sub'):''}</section>`;
}
function commission(){
 const r=partner(),name=staff[prefs.role][0];
 return `<section class="commission"><div class="commission-hero"><span>序章 · 第一宗委託</span><h1>有人上門</h1></div>
 <div class="commission-body"><div class="scene-caption">石硤尾 · 香城私家偵探事務所</div>
 <p>你叫${name}，同拍檔經營一間小小嘅私家偵探事務所。開張第一日，門鐘忽然響起。</p>
 <div class="commission-line">${portrait(r)}<div><small>${staff[r][0]} · 拍檔</small><p>「有客人嚟喇，交畀你。」</p></div></div>
 <div class="commission-line"><span class="commission-client" aria-hidden="true">森</span><div><small>森叔 · 夜曲唱片老闆</small><p>「唔該，幫我搵返張客人訂咗嘅唱片。啱啱舖頭得三個人。」</p></div></div>
 <section class="commission-file"><small>第一宗委託 · ★ 入門 · ${world.quick.duration} 分鐘</small><h2>${cases.quick.title}</h2><p>三件證物，一個真相。</p></section>
 <div class="commission-actions">${btn('back-intro',icon('back')+'重新揀角色','sub')}${btn('accept-intro','接下委託'+icon('next'),'primary')}</div>${btn('skip-intro','先睇其他委託'+icon('right'),'allCases')}</div></section>`;
}
function changeRole(){
 show('更換偵探',`<div class="roles role-switch">${join(['m','f'],r=>btn('role '+r,portrait(r)+`<span>${staff[r][0]}<small>${r==='m'?'男偵探':'女偵探'}</small></span>`+icon('check'),'role',`aria-pressed="${prefs.role===r}"`))}</div><p class="muted">唔會清除任何案件進度。</p>`);
}
let selected;
function portrait(r){return `<span aria-hidden="true" class="portrait ${r}"></span>`}
function face(i){
 const w=world[id];
 const [file,row,count]=w.cast||(w.sheet!==undefined?['more',w.sheet,4]:['faces',w.old,3]);
 return `<span class="face" aria-hidden="true" style="background-image:url(art/${file}.webp);background-size:300% ${count*100}%;background-position:${i*50}% ${row*100/(count-1)}%"></span>`;
}
function scenePicture(k,i,style=''){
 return `<span class="picture" aria-hidden="true" style="background-image:url(${assets.scene(k,i)});background-position:center ${(world[k].sceneSlot??i)%2*100}%;${style}">${sceneOverlay(k,i)}</span>`;
}
function cover(k){
 const w=world[k],n=w.sheet;
 const image=w.art?scenePicture(k,0):n===undefined?`<img loading="lazy" src="art/${w.poster||k}.webp" alt="">`:`<span style="background-position:${n%2*100}% ${Math.floor(n/2)*100}%"></span>`;
 return `<span class="cover" aria-hidden="true">${image}</span>`;
}
function atlas(){
 let lines='',controls='';
 for(const r of regions){
  const {geo:[lon,lat],anchor:[u,v]}=r;
  const x=(lon-113.8)/.66*100,y=(22.60-lat)/.48*100;
  const lock=!opened.has(r.id),active=r.id===selected,state=active?'chosen':lock?'sealed':'';
  lines+=`<g class="${state}"><path d="M${x} ${y} L${u} ${v}"/><ellipse cx="${x}" cy="${y}" rx="1" ry="1.7"/></g>`;
  controls+=btn('zone '+r.id,`${lock?icon('lock'):progress(r)===r.files.length?icon('check'):icon('pin')}${r.name}<b>${progress(r)}/${r.files.length}</b>`,`tag ${state} ${lock?'dim':''}`,`style="left:${u}%;top:${v}%" aria-pressed="${active}" aria-label="${r.heading}　已破 ${progress(r)} / ${r.files.length}${lock?' 待解鎖':''}"`);
 }
 return `<div class="atlas" aria-label="香港案件地圖"><span class="north">N<i></i></span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${controls}</div>`;
}
const duration=k=>world[k].duration||minutes[world[k].stars];
function difficulty(k){
 const n=world[k].stars;
 return `<div class="rating"><span aria-label="${n} 星">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>${ranks[n]} <em></em>${icon('clock')}${duration(k)} 分鐘</div>`;
}
function status(k){
 const a=read(k);
 return !unlocked(k)?'待解鎖':isActive(k)?`調查中 · ${a.found.length} 件證物${a.record?' · 最佳 '+a.record.grade:''}`:a.record?`${a.record.last} · 最佳 ${a.record.grade} · ${a.record.wins} 次通關`:'未調查';
}
function selectCase(k,fromIndex=false){
 const a=read(k),b=cases[k],w=world[k],open=unlocked(k),r=zoneOf(k);
 if(fromIndex)indexScroll=modal.scrollTop;
 show(r.heading,`<article class="dossier">
 <div class="poster">${cover(k)}<div class="caseNo">FILE　${marker(ids.indexOf(k)+1)}</div><div class="map">${icon('pin')}${w.region} · ${w.district}　${b.location}</div></div>
 <div class="blurb"><h2>${b.title}</h2>${difficulty(k)}<p>${b.hook}</p>
 <div class="record">${open?status(k):goal(r)}</div>
 ${btn('open '+k,open?((a.tab==='end'?'重溫結局':a.started?'繼續調查':'開始調查')+icon('next')):icon('lock')+'待解鎖','primary wide',open?'':'disabled')}</div></article>
 ${fromIndex?btn('back-files',icon('back')+'返回篩選結果','allCases'):''}`,'casefile');
}
function fileRow(k,action){
 const w=world[k],a=read(k);
 return btn(action+' '+k,cover(k)+`<span class="filecopy"><small>${w.district} · ${cases[k].location}</small>
 <strong>${cases[k].title}</strong>${difficulty(k)}
 <small>${isActive(k)?status(k):a.record?`已破案　·　最佳 ${a.record.grade}`:!unlocked(k)?'待解鎖':w.skill||'未調查'}</small></span>
 ${icon(!unlocked(k)?'lock':a.record&&!isActive(k)?'check':'right')}`,phase(k));
}
const filterDefs=[
 ['zone','篇章',regions.map(r=>[r.id,r.heading]),k=>world[k].zone],
 ['district','地區',[...new Set(ids.map(k=>world[k].district))].map(d=>[d,d]),k=>world[k].district],
 ['stars','難度',ranks.slice(1).map((r,i)=>[String(i+1),'★'.repeat(i+1)+' '+r]),k=>String(world[k].stars)],
 ['time','時間',[['5','5 分鐘內'],['15','6–15 分鐘'],['30','16 分鐘以上']],k=>{
   const n=Number(duration(k).match(/\d+/g).at(-1));return n<=5?'5':n<=15?'15':'30';
 }],
 ['status','進度',[['fresh','未調查'],['active','調查中'],['done','已破案'],['locked','待解鎖']],k=>unlocked(k)?phase(k):'locked']
];
let filters={},indexScroll=0;
function files(back=false){
 if(!back){filters={};indexScroll=0}
 show('案件檔案　'+completed()+' / '+ids.length,`<div class="filterbar">
 <input type="search" id="filename" placeholder="搜尋案名或地點" aria-label="搜尋案名或地點">
 ${join(filterDefs,([name,label,options])=>`<select aria-label="${label}" id="by-${name}"><option value="">全部${label}</option>${join(options,([v,t])=>`<option value="${v}">${t}</option>`)}</select>`)}</div>
 <div class="filtercount"><span role="status" id="resultcount"></span>${btn('files',icon('reset')+'清除篩選')}</div>
 <div class="list" id="allfiles"></div><p class="muted">各案獨立存檔，重玩保留最佳評級。現有委託全部免費。</p>`,'catalog');
 function results(){
  const query=filters.filename?.trim()||'';
  const found=filesByZone.filter(k=>[cases[k].title,world[k].district,cases[k].location].some(t=>t.includes(query))&&
   filterDefs.every(([key,,,field])=>!filters[key]||field(k)===filters[key]||key==='status'&&filters[key]==='done'&&isDone(k)));
  $('#resultcount').textContent=`符合條件　${found.length} / ${ids.length} 宗`;
  $('#allfiles').innerHTML=join(found,k=>fileRow(k,'file'))||'<p>搵唔到符合條件嘅委託，試吓放寬篩選。</p>';
 }
 for(const field of modal.querySelectorAll('.filterbar > *')){
  const key=field.id.replace('by-','');
  field.value=filters[key]||'';
  field.oninput=()=>{filters[key]=field.value;results()};
 }
 results();modal.scrollTop=indexScroll;
}
function zonePanel(r){
 return `<section class="district" id="current-zone" tabindex="-1"><div class="zonehead">
 <h2>${r.heading}<small>${progress(r)} / ${r.files.length}</small></h2>
 <p>${goal(r)}</p><progress value="${progress(r)}" max="${r.files.length}"></progress></div>
 <div class="list">${join(r.files,k=>fileRow(k,'select'))}</div></section>`;
}
function selectZone(k){
 selected=k;render(false);
 const list=$('#current-zone');
 list.focus({preventScroll:true});
 if(matchMedia('(max-width:760px)').matches)list.scrollIntoView({block:'start'});
}
function office(){
 const pick=recommend(),n=completed(),other=partner();
 if(!selected)selected=world[pick].zone;
 const lines=other==='f'?['委託都喺枱面，你揀邊單先？','你搵破綻，我查記錄。有新線索就嗌我。','報告交齊。喂，凍奶茶定熱啡？']:['今日你話事。想去邊度開工？','你支筆借我吖。上次記低嗰句，真係有用。','全部搞掂！好拍檔，今餐我請。'];
 return `<section class="hero"><div class="inner"><div class="office-name">香城私家偵探事務所</div>
 <h1>香城<span>私家偵探</span></h1>
 <p>${staff[other][0]}<i>「${lines[n===ids.length?2:n?1:0]}」</i></p>
 <div class="identity-row">${portrait(prefs.role)}<div><small>目前偵探</small><strong>${staff[prefs.role][0]}</strong></div>${btn('change-role','更換角色','identity-btn')}${btn('replay-intro','重溫開場','identity-btn')}</div></div></section>
 <div class="work"><section class="quickStart"><div><small>${isActive(pick)?'繼續上次調查':isDone(pick)?'重溫委託':'搭檔推薦'}　·　${world[pick].district}　·　${duration(pick)} 分鐘</small><h2>${cases[pick].title}</h2><p>${cases[pick].hook}</p></div>${btn('open '+pick,(isActive(pick)?'繼續':isDone(pick)?'重溫':'接案')+icon('next'),'primary')}</section>
 <div class="sectionhead"><h2>${icon('map')}案件地圖</h2><small>已破案　<b>${marker(n)}</b> / ${marker(ids.length)}</small>${btn('files','全部檔案'+icon('right'))}</div>
 <div class="spread"><section class="chart">${atlas()}<div class="legend"><span>可調查</span><span>待解鎖</span><small>揀區後可自由接案</small></div></section>${zonePanel(regionById[selected])}</div>
 <footer>人物、案件及案發場所純屬虛構　·　地圖依據 Natural Earth<br>進度儲存喺目前瀏覽器　·　<a href="three/">三案舊版</a>　·　<a href="classic/">香城中學原版</a></footer></div>`;
}
