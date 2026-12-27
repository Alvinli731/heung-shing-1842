'use strict';
// One scene sheet per case. X/Y are centers in percent of one half of a sheet.
const locations23={
 press:[[[10,72,17,37],[87,71,23,35]],[[13,20,22,35],[89,72,21,33]]],
 stage:[[[20,67,38,44],[53,68,19,38],[82,68,28,39]],[[24,68,43,39],[72,66,46,35]]],
 tram:[[[10,30,18,31],[91,30,16,31]],[[10,24,18,34],[87,26,23,39]]],
 market:[[[14,65,18,39],[85,50,21,53]],[[19,52,28,42],[55,59,31,41],[86,50,13,46]]],
 pitch:[[[13,30,15,25],[87,28,19,34]],[[18,68,28,38],[82,68,24,37]]],
 reef:[[[22,71,28,38],[80,68,27,43]],[[18,59,25,40],[48,61,26,41],[82,61,28,42]]],
 kiln:[[[26,61,27,41],[74,65,26,42]],[[20,66,30,37],[82,65,25,42]]],
 broth:[[[18,72,22,27],[48,60,14,56],[80,69,32,34]],[[14,64,17,30],[45,61,31,41],[83,56,30,47]]]
};
['press','market','tram','stage','pitch','reef','kiln','broth'].forEach((k,i)=>{
 const w=cases[k].visual;
 w.rooms=locations23[k];
 w.poster=k+'-poster';
 if(['market','stage','broth'].includes(k))w.emblem=k+'-emblem';
 w.cast=['cast'+Math.floor(i/4),i%4,4];
});
function insertArt(id,i){
 const c=cases[id];
 return (inserts[id]?.[i]||[]).map(([key,x,y,w,h,angle=0])=>{
  if(id==='kiln'&&key==='bowl')return `<span class="inscription" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><svg viewBox="0 0 100 18"><text x="50" y="14" fill="#19436e" text-anchor="middle" font-size="17" font-weight="700">${c.facts.word}</text></svg></span>`;
  const graphic=fieldPlate(id,key,c).replace('<svg ','<svg preserveAspectRatio="none" ');
  return `<span class="insert" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;transform:rotate(${angle}deg)">${graphic}</span>`;
 }).join('');
}
const inserts={
 market:[[["sale",6,48,15,34,-4],["legend",77,33,16,30]],[["take",8,35,22,31],["gross",43,64,14,7],["cut",81,30,9,37]]],
 pitch:[[["display",43,79,15,11],["target",78.5,11,16,31]],[["rail",7,56,21,29],["seats",73,53,17,30]]],
 reef:[[["weights",10,55,25,33]],[["claim",7,48,19,28],["copies",36,47,24,32],["handover",70,44,22,30]]],
 kiln:[[["bowl",16,46,21,10]],[["shift",71,47,20,34]]],
 broth:[[["mock",9,64,17,17],["uniform",69,58,23,23]],[["award",8,52,13,18]]],
 press:[[['ticket',77.5,61,20,15,-5]],[['route',6,7,16,24],['seats',81,60,17,24,-3]]],
 stage:[[['record',13,52,9,11,7],['record',25,67,10,12,-6],['empty',45,53,16,26],['sample',69,49,27,36]], [['catch',8,55,32,28],['carry',49,55,47,25]]],
 tram:[[['noodle',3,17,15,26,-6],['salon',84,17,14,26,5]],[['glass',4,9,13,22,-10],['log',78,14,20,20,4]]]
};
