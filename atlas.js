'use strict';
// Real coastlines have four independent controls. The tutorial never owns land.
const mapLabels={
 north:[491,211],kowloon:[605,454],island:[614,586],isles:[218,547]
};
const chartRegions=regions.filter(r=>mapLabels[r.id]);
const zoneState=r=>!opened.has(r.id)?'locked':progress(r)===r.files.length?'complete':'available';
const statusText={locked:'待解鎖',complete:'已完成',available:'可調查'};
const zoneIcon={locked:'lock',complete:'check',available:'pin'};
function requirement(r){
 const prior=regions[regions.indexOf(r)-1];
 return {prior,missing:prior?Math.max(0,prior.target-progress(prior)):0};
}
function zoneAttrs(r){
 const state=zoneState(r);
 const info=`${r.heading}，${statusText[state]}，已破 ${progress(r)} / ${r.files.length}`;
 return `aria-pressed="${selected===r.id}" aria-label="${info}" aria-controls="current-zone" data-state="${state}" data-region="${r.id}"`;
}
function zoneButton(r,chapter=false){
 const state=zoneState(r),count=progress(r),total=r.files.length;
 const tally=`<b>${count}/${total}</b>`;
 const badge=`<span class="state-mark">${icon(zoneIcon[state])}</span>`;
 if(chapter){
  const n=regionById.kowloon;
  const caption=state==='complete'?'已完成 · 已獲「入門章」':opened.has(n.id)?'九龍已開放 · 可繼續練習':`再破 ${r.target-count} 宗開放九龍`;
  return btn('zone '+r.id,`<span class="chapter-symbol">${icon('book')}</span>
    <span class="practice-text"><strong>${r.heading}</strong>${tally}<small>${caption}</small></span>
    <span class="practice-meter" aria-hidden="true">${join(r.files,(_,i)=>`<i class="${i<count?'filled':''}"></i>`)}</span>
    <span class="browse">${selected===r.id?'已選':'揀案'}${icon('right')}</span>`,'region-card practice',zoneAttrs(r));
 }
 const {prior,missing}=requirement(r);
 const desc=state!=='locked'?statusText[state]:prior.id==='rookie'?`入門尚欠 ${missing} 宗`:`${prior.name}尚欠 ${missing} 宗`;
 return btn('zone '+r.id,`${badge}<strong>${r.name}</strong>${tally}<small>${desc}</small>
 <span class="cursor">${icon('right')}</span>`, `region-card locality${state==='locked'?' dim':''}`,zoneAttrs(r));
}
function atlas(){
 const coastlines=join(chartRegions,r=>{
  const [x,y]=mapLabels[r.id],state=zoneState(r);
  const label=state==='locked'?'鎖定':state==='complete'?'已完成':'可調查';
  const sign=state==='locked'?'<rect x="-10" y="-2" width="20" height="16" rx="3"/><path d="M-6-2v-5a6 6 0 0 1 12 0v5"/>':
    state==='complete'?'<circle r="13"/><path d="M-7 0l5 5 9-11"/>':'<circle r="8" fill="currentColor"/>';
  return `<g class="land" role="button" tabindex="0" data-do="land ${r.id}" ${zoneAttrs(r)}>
   <title>${r.name} · ${label} · ${progress(r)}/${r.files.length}</title>
   <path class="shore" d="${coast.zones[r.id]}"/>
   <path class="coating" d="${coast.zones[r.id]}"/>
   <g class="map-name" transform="translate(${x} ${y})">
    <rect x="-80" y="-32" width="160" height="68" fill="transparent"/>
    <text x="0" y="13">${r.name}</text>
    <g class="map-sign" transform="translate(-64 0)">${sign}</g>
   </g>
  </g>`;
 });
 return `<div class="atlas">
 <svg class="harbour" viewBox="0 0 1000 750" role="group" aria-label="香港案件地圖，撳地區查看委託">
  <defs>
   <pattern id="hatching" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V15" stroke="#abc0ce" opacity=".22" stroke-width="3"/></pattern>
   <pattern id="grid" width="84" height="84" patternUnits="userSpaceOnUse"><path d="M0 84V0H84" fill="none" stroke="#7fb7d3" stroke-opacity=".17" stroke-width="1.7"/></pattern>
   <pattern id="solved" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2" fill="#a1eccf" opacity=".35"/></pattern>
  </defs>
  <rect width="1000" height="750" fill="url(#grid)"/>
  <g class="depth">${join(coast.soundings,(d,i)=>`<path d="${d}" opacity="${.44-i*.14}"/>`)}</g>
  ${coastlines}
  <path class="boundaries" d="${coast.divisions}"/>
  <g aria-hidden="true" class="annotations">
   <text x="469" y="502" class="channel">維港</text>
   <text x="214" y="610">大嶼山</text>

   <g transform="translate(910 114)" class="compass">
    <circle r="40"/><path d="M-49 0H49M0-50V50"/>
    <path fill="#f6d496" d="M0-40L12 20 0 10 -12 20Z"/><path fill="#997340" d="M0-40V10L12 20Z"/>
    <text y="-61">N</text>
   </g>
   <path stroke="#7dabc0" stroke-width="3" fill="none" d="M774 680v13H928v-13M851 685v8"/>
   <text x="851" y="670" class="scale">10 km</text>
  </g>
 </svg></div>`;
}
function areaBrowser(){
 return `<div class="area-browser">
   ${zoneButton(regionById.rookie,true)}
   <section class="chart" id="chart" aria-label="地區選擇">
    ${atlas()}
    <div class="map-key"><span>${icon('pin')}可調查</span><span>${icon('lock')}待解鎖</span><span>${icon('check')}已完成</span></div>
   </section>
   <div class="localities">${join(chartRegions,r=>zoneButton(r))}</div>
 </div>`;
}
function zonePanel(r){
 const state=zoneState(r),{prior}=requirement(r);
 let cta='';
 if(state==='locked'){
  let target=prior;
  while(!opened.has(target.id))target=requirement(target).prior;
  cta=btn('prerequisite '+target.id,(target.id==='rookie'?'揀入門委託':`去${target.name}揀案`)+icon('right'),'to-unlock');
 }
 return `<section class="district" id="current-zone" aria-labelledby="zone-title" data-state="${state}">
 <div class="zonehead" aria-live="polite">
 <h2 id="zone-title">${icon(r.id==='rookie'&&state==='available'?'book':zoneIcon[state])}${r.heading}<small>${progress(r)} / ${r.files.length}</small></h2>
 <p>${state==='complete'&&r.id!=='rookie'?'全部委託已完成 · 可重溫結局':goal(r)}</p>${cta}
 <progress aria-label="已破案" value="${progress(r)}" max="${r.files.length}"></progress></div>
 <div class="list">${join(r.files,k=>fileRow(k,'select'))}</div>
 ${btn('to-map',icon('map')+'返回案件地圖','return-map')}</section>`;
}
function selectZone(k,from){
 if(!regionById[k])return;
 selected=k;
 const active=document.activeElement===from;
 const root=$('.area-browser');
 // Retain the actual SVG and keyboard focus. Don't shift the chart on every tap.
 root.querySelectorAll('[data-region]').forEach(node=>node.setAttribute('aria-pressed',node.dataset.region===k));
 const browse=$('.browse');
 browse.innerHTML=(k==='rookie'?'已選':'揀案')+icon('right');
 $('#current-zone').outerHTML=zonePanel(regionById[k]);
 const panel=$('#current-zone');
 observeCovers(main);
 if(active && !from.isConnected)$('.region-card[aria-pressed=true]').focus({preventScroll:true});
 const head=panel.querySelector('.zonehead').getBoundingClientRect();
 const target=Math.min(148,innerHeight*.22);
 if(head.top<0||head.bottom+target>innerHeight&&head.top>12){
  window.scrollBy(0,head.top<0?head.top-20:Math.min(head.top-12,head.bottom+target-innerHeight));
 }
}
document.addEventListener('keydown',e=>{
 if(e.target.matches('.land')&&['Enter',' '].includes(e.key)){
  e.preventDefault();
  if(!e.repeat)selectZone(e.target.dataset.region,e.target);
 }
});
