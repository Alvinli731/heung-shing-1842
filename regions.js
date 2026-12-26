'use strict';
// Only the itinerary owns thresholds and map placement. Markers represent chapters,
// never individual files. Use {count:5} for a fixed threshold or {share:.5}.
const regions=[
 {id:'rookie',name:'新手篇',heading:'新手偵探篇',area:'九龍',geo:[114.168,22.333],anchor:[29,44],gate:{share:.5}},
 {id:'kowloon',name:'九龍',heading:'九龍正式委託',area:'九龍',geo:[114.182,22.317],anchor:[80,58],gate:{share:.5}},
 {id:'island',name:'港島',heading:'港島委託',area:'港島',geo:[114.142,22.286],anchor:[59,83],gate:{share:.5}},
 {id:'north',name:'新界',heading:'新界委託',area:'新界',geo:[114.06,22.428],anchor:[55,19],gate:{share:.5}},
 {id:'isles',name:'離島',heading:'離島委託',area:'離島',geo:[114.003,22.268],anchor:[20,79],gate:{share:.5}}
];
const regionById=Object.fromEntries(regions.map(r=>[r.id,r]));
const ids=Object.keys(world);
for(const r of regions){
 r.files=ids.filter(k=>world[k].zone===r.id);
 r.target=Math.min(r.files.length,r.gate.count??Math.ceil(r.files.length*r.gate.share));
}
const filesByZone=regions.flatMap(r=>r.files);
if(filesByZone.length!==ids.length||ids.length!==Object.keys(cases).length||ids.some(k=>!cases[k]))throw Error('案件索引同劇本唔相符');
const isDone=k=>!!read(k).record;
const isActive=k=>read(k).started&&read(k).tab!=='end';
const completed=()=>ids.filter(isDone).length;
const progress=r=>r.files.filter(isDone).length;
const zoneOf=k=>regionById[world[k].zone];
const unlocked=k=>opened.has(world[k].zone);
const OPEN_KEY='hc-regions-v1';
// The eight-file site's gates counted only completed main cases. Snapshot that
// permission once, including cases formerly open but never started.
const legacyGates={tape:0,school:0,tea:1,cinema:2,estate:3,light:4,ferry:5};
let opened;
function syncRegions(){
 const saved=store.read(OPEN_KEY);
 opened=new Set([regions[0].id,...(saved||[])]);
 if(!saved && (store.read('hc-office')||ids.some(k=>read(k).started||isDone(k)))){
  const mainWins=Object.keys(legacyGates).filter(k=>world[k]&&isDone(k)).length;
  for(const [k,n] of Object.entries(legacyGates))if(world[k]&&mainWins>=n)opened.add(world[k].zone);
 }
 for(const [i,r] of regions.entries()){
  if(r.files.some(k=>read(k).started||isDone(k)))opened.add(r.id);
  const prev=regions[i-1];
  if(prev&&opened.has(prev.id)&&progress(prev)>=prev.target)opened.add(r.id);
 }
 if(!saved||opened.size!==saved.length)store.write(OPEN_KEY,[...opened]);
}
function recommend(){
 const next=regions.find((r,i)=>opened.has(r.id)&&regions[i+1]&&!opened.has(regions[i+1].id));
 const candidates=[...(next?.files||[]),...filesByZone.filter(unlocked)];
 const last=store.read('hc-last-v1');
 return (last&&candidates.includes(last)&&isActive(last)&&last)||candidates.find(isActive)||candidates.find(k=>!isDone(k))||filesByZone[0];
}
function goal(r){
 const i=regions.indexOf(r),prev=regions[i-1],next=regions[i+1];
 if(!opened.has(r.id))return `待解鎖　·　${opened.has(prev.id)?'':'先解鎖'}${prev.name}${opened.has(prev.id)?'':'，再'}破 ${prev.target} 宗可開放（${progress(prev)}/${prev.target}）`;
 if(next&&!opened.has(next.id))return `再破 ${Math.max(0,r.target-progress(r))} 宗不同案件，開放${next.heading}`;
 if(r.id==='rookie')return progress(r)===r.files.length?'已獲成就　·　新手偵探畢業':'正式委託已開放，完成全篇可獲畢業章';
 return next?`${next.heading}已開放`:'自由接案，重玩保留最佳評級';
}
function phase(k){
 return isActive(k)?'active':isDone(k)?'done':'fresh';
}
