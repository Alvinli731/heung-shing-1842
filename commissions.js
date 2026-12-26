'use strict';
// Art direction for the first counter pack. Each row maps to a single 2:1 half sheet.
// Locations are approximate. The public map groups these by district chapter.
const counters={
 quick:[[114.168,22.333],[[16,56,22,58],[38,79,17,32],[73,64,43,62]]],
 buns:[[114.171,22.305],[[18,65,33,51],[47,64,18,50],[78,79,40,29]]],
 bus:[[114.169,22.319],[[13,47,20,52],[40,86,26,26],[66,68,22,37],[85,90,14,19]]],
 bloom:[[114.172,22.325],[[20,49,38,81],[51,77,29,28],[83,75,20,32]]],
 photo:[[114.17,22.313],[[14,71,17,31],[33,78,18,24],[60,76,35,26],[89,58,21,46]]],
 laundry:[[114.188,22.306],[[17,72,30,42],[45,69,22,47],[79,75,39,36]]],
 court:[[114.162,22.33],[[14,69,22,43],[40,70,26,46],[65,71,16,36],[87,69,21,35]]],
 kite:[[114.19,22.329],[[10,70,16,31],[36,73,35,39],[61,63,12,47],[84,66,30,50]]]
};
cases.quick.visual={sheet:0,district:'石硤尾',stars:1,duration:'2–3',tutorial:true,skill:'對照編號',pair:['先搵實物，唔使記低成段口供。','讀出編號，再睇邊個講錯。'],frames:['receipt','albums'],win:['對返個編號，拎錯唱片嗰個係你！','原來你拎錯咗張唱片！'],fail:'仲未搵返張唱片'};
Object.entries(counters).forEach(([k,[geo,targets]],i)=>{
 const meta={zone:'rookie',region:'九龍',geo,rooms:[targets],art:'counter'+Math.floor(i/2),sceneSlot:i%2};
 if(i)meta.cast=i<=4?['castA',i-1,4]:['castB',i-5,3];
 Object.assign(cases[k].visual,meta);
});
