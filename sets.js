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
 press:[[['paper',77.5,61,20,15,-5]],[['route',6,7,16,24],['seats',81,60,17,24,-3]]],
 stage:[[['pin',13,52,9,11,7],['pin',25,67,10,12,-6],['empty',45,53,16,26],['sample',69,49,27,36]], [['catch',8,55,32,28],['carry',49,55,47,25]]],
 tram:[[['noodle',3,17,15,26,-6],['salon',84,17,14,26,5]],[['glass',4,9,13,22,-10],['log',78,14,20,20,4]]]
};

// The painted frame and the readable close-up share the same evidence diagram.
// Coordinates refer to one room. Third and fourth fields are width and height.
const surfaces28={
 neon:[[[13.6,62.5,29.6,21.7],[65.8,60.3,17.6,21.9]],[[10,55,40,32],[66.1,34.1,23.3,34.5]]],
 station:[[[11,53.5,26.2,30.1,-3],[72.3,64,18.4,14.6]],[[8.5,64,23,22],[40.9,59.6,20.6,24.4],[69.6,63,24,23]]],
 pool:[[[9,59,37.4,23.7,-3],[59.4,50,35.4,25.4]],[[12,67,28.5,22.8],[63.3,66.4,25.2,24]]],
 bakery:[[[12,43,26,19],[66,58,20.5,23.5,7]],[[6,67,20.3,21.5],[33,68.1,21.7,16.6],[62.2,57,29.6,31.3]]],
 barber:[[[10.5,64,16.1,21.6],[38.3,65.4,54.3,23]],[[10.1,61.6,13,6.8],[35,59,30,27],[72,47.6,23.4,24.6]]]
};
const targets28={
 neon:[[[28,75,34,31],[77,68,29,36]],[[30,71,48,38],[80,55,32,52]]],
 station:[[[24,69,28,34],[81,57,28,53]],[[20,77,29,33],[51,72,24,33],[82,75,26,32]]],
 pool:[[[27,71,40,28],[76,64,39,33]],[[25,78,33,27],[77,76,30,33]]],
 bakery:[[[25,62,31,43],[70,65,37,31]],[[16,78,23,25],[44,77,24,20],[78,73,33,34]]],
 barber:[[[18,76,21,31],[65,77,57,31]],[[17,66,27,48],[50,72,34,31],[84,63,27,42]]]
};
Object.keys(surfaces28).forEach((k,row)=>{
 const c=cases[k];
 Object.assign(c.visual,{cast:['cast28',row,5],poster:k+'-poster',rooms:targets28[k],edition:28});
 inserts[k]=surfaces28[k].map((room,i)=>room.map((box,j)=>[c.places[i].items[j],...box]));
});
