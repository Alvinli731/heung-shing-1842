'use strict';
// Local scratch models only. Never read the solution or write the save.
const experiments={
 neon:{
  requires:['before','circuit'],title:'跟開場相試燈',note:'試吓撳唔同嘅掣，睇燈樣點變。',
  buttons:['甲','乙','丙','重設'],initial:()=>({presses:[]}),
  change(m,i){if(i===3)m.presses=[];else m.presses.push(i)},
  render(m,f){
   const lights=[...f.start];
   for(const p of m.presses)for(const i of f.circuits[p])lights[i]=!lights[i];
   const log=m.presses.slice(-6).map(i=>f.switches[i]).join(' → ');
   return fieldPlate(id,'simulate',game,lights)+'<output>'+(log?'第 '+m.presses.length+' 下　'+(m.presses.length>6?'… ':'')+log:'開場')+'</output>'+
    hiddenReading(f.shapes.map((shape,i)=>shape+(lights[i]?'着':'熄')).join('、'));
  }
 },
 station:{
  requires:['master','air'],title:'兩路對時',note:'按台鐘揀一段，一齊睇兩份抄本。',
  buttons:['00–04','04–07','07–12'],initial:()=>({part:0}),
  change(m,i){m.part=i},
  render(m){
   return ['master','air'].map((key,i)=>{
    const text=game.items[key].body.split('\n')[m.part].split('　')[1];
    return '<div class="compare-row"><b>'+(i?'出街':'原聲')+'</b><span>'+text+'</span></div>';
   }).join('');
  }
 },
 pool:{
  requires:['start','score'],title:'逐拍重播',note:'由起點開始，數吓每條線轉過幾多次邊。',
  buttons:['上一拍','下一拍','返起點'],initial:()=>({beat:0}),
  change(m,i,f){m.beat=i===2?0:Math.max(0,Math.min(f.touches[0].length,m.beat+(i?1:-1)))},
  render(m,f){
   const label=m.beat?'第 '+m.beat+' 拍':'起點';
   return '<output>'+label+'</output>'+f.lanes.map((lane,j)=>{
    const sequence=(f.start+f.touches[j]).slice(0,m.beat+1);
    return '<div class="compare-row"><b>'+lane+'線</b><span>'+[...sequence].join(' → ')+'</span></div>';
   }).join('');
  }
 },
 bakery:{
  requires:['design','sample'],title:'轉一轉盒蓋',note:'揀盒同蓋，順時針轉一格。紅點標住第一隻窗。',
  buttons:['換盒','換蓋','轉一格'],initial:()=>({box:0,step:1,turn:0}),
  change(m,i){if(i===0)m.box=(m.box+1)%3;else if(i===1)m.step=3-m.step;else m.turn=(m.turn+1)%6},
  render(m,f){
   const order=f.orders[m.box];
   return fieldPlate(id,'spin',game,m)+hiddenReading(f.codes[m.box]+'盒 '+(m.step===1?'A':'B')+'蓋，圓點窗'+order[m.turn]+'，下一窗'+order[(m.turn+m.step)%6]);
  }
 },
 barber:{
  requires:['fold'],title:'試摺價目紙',note:'揀一檔試摺。上下對齊嘅格，就係疊埋嗰兩格。',
  buttons:['甲','乙','丙'],initial:()=>({crease:0}),
  change(m,i){m.crease=i},
  render(m,f){
   const code=this.buttons[m.crease],n=f.folds[code],left=n>=4;
   const cols=Array.from({length:Math.max(n,8-n)},(_,i)=>left?i+1:i+n+1);
   const over=cols.map(j=>2*n+1-j).map(j=>j>0&&j<=8?j:'');
   return '<output>'+code+'　沿第 '+n+' 格後摺'+(left?'向左':'向右')+'</output><div class="fold-test">'+cols.map((v,j)=>
    '<div><span>'+(over[j]||'')+'</span><b>'+v+'</b></div>').join('')+'</div>';
  }
 }
};
function hiddenReading(text){return '<span class="bench-read">'+text+'</span>'}
function experiment(k){
 const spec=experiments[id];
 if(!spec||!spec.requires.includes(k)||!spec.requires.every(collected))return '';
 const state=spec.initial();
 return `<section class="paper-run bench" data-model='${JSON.stringify(state)}'>
  <strong>${spec.title} · 模擬</strong><p>${spec.note}</p>
  <div class="paper-shot" aria-live="polite" aria-atomic="true">${spec.render(state,game.facts)}</div>
  <div class="paper-nav">${join(spec.buttons,(label,i)=>btn('experiment '+i,label,'sub'))}</div>
 </section>`;
}
function stepExperiment(button,index){
 const pane=button.closest('.bench'),spec=experiments[id];
 const state=JSON.parse(pane.dataset.model);
 spec.change(state,index,game.facts);
 pane.dataset.model=JSON.stringify(state);
 pane.querySelector('.paper-shot').innerHTML=spec.render(state,game.facts);
}
