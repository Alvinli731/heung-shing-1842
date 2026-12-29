'use strict';
// Crop the identical witness portrait used in the interview.
function evidenceFace(id,i,x,y,w){
 const b=world[id];
 const [sheet,row,n]=b.cast||(b.sheet!==undefined?['more',b.sheet,4]:['faces',b.old,3]);
 return `<image href="art/${sheet}.webp" x="${x-i*w}" y="${y-row*w}" width="${w*3}" height="${w*n}" preserveAspectRatio="none" style="clip-path:inset(${row*w}px ${(2-i)*w}px ${(n-row-1)*w}px ${i*w}px)"/>`;
}
// Case-specific evidence diagrams. Coordinates are in the player's viewing direction.
let lensIndex=0;
function fieldPlate(id,k,c,frame){
 const height=({'cinema/film':216,'tea/phone':216,'estate/cam':163})[id+'/'+k]||138;
 const f=c.facts, ink='#152e39',gold='#ffc767',blue='#449bd2',red='#b33437',cream='#fff0ca',mint='#96e3d1';
 const rect=(x,y,w,h,col,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" rx="${r}"/>`;
 const dot=(x,y,r,col)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
 const line=(d,col,w=3)=>`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const t=(x,y,s,col=cream,n=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" font-weight="600" fill="${col}">${s}</text>`;
 const each=(a,fn)=>a.map(fn).join('');
 const name=i=>c.people[i].name;
 const panel=(a,b)=>rect(10,10,260,116,'#264653')+t(140,49,a,gold,19)+t(140,95,b,'white',21);
 const cards=(a,b)=>each(a,(v,i)=>rect(8+i*90,16,84,104,'#315263')+t(50+i*90,52,v,gold)+t(50+i*90,92,b[i]));
 const three=(fn)=>each([50,140,230],fn);
 const hairpin=line('M66 86L199 59',gold,6)+each([0,1,2,3,4],a=>dot(193+11*Math.sin(a*1.257),58+11*Math.cos(a*1.257),8,gold))+dot(193,58,6,red);
 const tin=rect(32,32,62,75,'#c6d7dd')+rect(26,26,74,14,'#ef8c44')+rect(43,43,10,59,'#eff8fa');
 const pockets=(x,round,checks)=>rect(x-29,17,58,62,'#ba8961')+rect(x-36,16,19,54,checks?'#814052':blue)+(checks?line(`M${x-34} 24h15m-15 10h15m-15 10h15m-15 10h15M${x-27} 17v51`,cream,2):'')+line(`M${x-10} 43h30v13`+(round?'a15 15 0 0 1 -30 0':'v13h-30v-13')+'Z',ink,3);
 const pots=(tags)=>three((x,i)=>(i===2?'':line(`M${x-20} 47h-15v10h15`+(i===0?`M${x+20} 47h15v10h-15`:''),'#db925f',5))+rect(x-25,39,50,44,'#a4573c',13)+rect(x-26,31,52,8,'#e6a975')+rect(x-8,24,16,8,'#bf7450')+rect(x+11,29,8,20,cream,1)+(i===0?rect(x-25,54,50,9,gold)+rect(x-6,52,12,13,'#fff1a0',1):'')+t(x,108,tags[i],cream,18));
 const face=(x,y,col,w=40)=>evidenceFace(id,col,x-w/2,y,w);
 const arrow=(x,y)=>line(`M${x-8} ${y}h16l-6 -6m6 6-6 6`,gold,2.5);
 const scaleAt=(x,y,z,g)=>`<g transform="translate(${x} ${y}) scale(${z})">${g}</g>`;
 const custom={neon:cityPlate,station:cityPlate,pool:tidalPlate,bakery:tidalPlate,barber:barberPlate}[id];
 if(custom){
  const graphic=custom(id,k,c,{f,ink,gold,blue,red,cream,mint,rect,dot,line,t,each,name,panel,cards,three,face,arrow,scaleAt,frame});
  return `<svg viewBox="0 0 280 138" aria-hidden="true">${rect(0,0,280,138,ink)}${graphic}</svg>`;
 }
 // Both cameras face the same wall. Only the photo resolves identities.
 const pressBench=(photo,frame)=>{
  const brass='#edbc74',wood='#80503b',pane='#89c7cd';
  const hand=(x,sign)=>`<g transform="translate(${x} 67) scale(${sign} 1)">
    <path d="M-6 -10h12l1 16h-14Z" fill="#487179"/>
    <path d="M-6 5h12l1 6 5 4q1 3-2 3l-4-2v8q-2 3-4 0-1 4-4 0-3 2-4-2l-1-9Z" fill="#f9cd97" stroke="#5c3528" stroke-width="1.2"/>
    <path d="M2 24v-6M-2 24v-6" stroke="#ab6a50"/></g>`;
  const heads=[0,2,1];
  const anchors=rect(4,4,272,48,'#284857')+
   rect(26,6,46,43,wood,1)+rect(31,10,36,39,'#bd8152',1)+rect(35,13,28,17,'#603c2b',1)+dot(60,38,3,brass)+
   rect(127,8,26,40,'#b6a788',0)+rect(144,8,9,40,'#837a6a',0)+rect(122,6,36,6,'#e7d4ad',0)+rect(122,43,36,6,'#d6bf96',0)+
   rect(201,9,58,36,pane,1)+line('M201 26h58M220 9v36M240 9v36',ink,3)+line('M198 46h64',brass,4);
  const bench=rect(5,60,270,55,wood)+line('M95 61v53M185 61v53','#ca9362',2);
 // Same fixed camera as the staff photograph. The gold outline and counters
 // are tracking annotations. No colour or identity is encoded in this shot.
 const passFrame=n=>{
  const x=[255,230,230,230,185,140,140,140,95,50,50,50,21][n];
  const contact=[2,6,10], down=contact.includes(n);
  const active=contact.findIndex(v=>v===n);
  const arm=(from,to,y,side)=>{
   const d=to-from;
   return line(`M${from} 60l${d*.76} ${(y-60)*.76}`,'#638393',11)+
    line(`M${from+d*.76} ${60+(y-60)*.76}L${to} ${y}`,'#ffc091',9)+
    rect(to-5,y-4,10,12,'#ffd1a7',4)+line(`M${to} ${y}l${side*6} 3`,'#f3b27d',4);
  };
  const marker=(a,y)=>rect(a-10,y,20,5,'#502b1c',1)+rect(a-7,y-4,14,5,'#da8e57',1)+dot(a,y-6,5,'#a75e35');
  const ticket=rect(x-16,80,32,23,gold,1)+rect(x-14,82,28,19,'#fff7dd',1)+
   each(contact, (v,i)=>n>v?rect(x-11+i*8,94,6,4,'#738089',1):'');
  return anchors+bench+rect(6,78,34,29,'#b37841')+rect(9,81,28,22,ink)+
   rect(249,77,25,28,'#ccb48d',1)+rect(247,76,25,26,cream,1)+
   ticket+three((a,i)=>{
    const j=2-i, at=contact[j], pressing=j===active;
    const right=n===at-2, left=n===at+2;
    const stage=rect(a-27,39,54,20,ink)+t(a,54,f.seats[heads[i]],gold,14);
    const tool=pressing?marker(a,89):marker(a-21,77);
    const grip=pressing?arm(a-18,a-1,81,1):arm(a-18,left?x+17:a-32,left?88:72,1);
    const rest=arm(a+18,right?x-17:(pressing?a+19:a+30),right?88:(pressing?92:72),-1);
    return stage+tool+grip+rest+t(a,132,n>=at?'● 1':'○ 0',n>=at?gold:mint,14);
   })+(down?line(`M${x-9} 104l-4 5m13-5v6m9-6 4 5`,gold,2):'');
 };
  if(frame!==undefined)return passFrame(frame);
  return anchors+bench+three((x,i)=>{
   const pos=rect(x-28,39,56,20,ink)+t(x,54,f.seats[heads[i]],gold,14);
   if(photo){
    const col=heads[i];
    return pos+rect(x-27,60,54,54,brass)+
     face(x,63,col,48)+
     t(x,131,name(col),cream,15);
   }
   const paper=rect(x-14,78,28,23,'#573728',1)+rect(x-14,75,28,23,'#ffefd1',1);
   const stamp=rect(x-9,81,18,9,'#512818',2)+rect(x-6,79,12,8,'#dc914c',2)+dot(x,81,4,'#60331c');
   return pos+paper+stamp+hand(x-19,1)+hand(x+19,-1)+
    t(x,111,'印位 '+(f.pass.indexOf(heads[i])+1),cream,14);
  })+
  (photo?'':rect(6,118,34,17,'#b57743',1)+rect(10,117,26,8,cream,1)+line('M6 121h34',brass,4)+
   each([72,162,252],x=>line(`M${x} 125h-26m8-6-8 6 8 6`,gold,3))+
   t(108,131,'傳紙',cream,14)+t(198,131,'傳紙',cream,14)+
   each([4,2,0],d=>rect(253+d,117+d,18,13,'#fff5df',1)));
 };
 // The two loupes use the same paths as the printed ticket. No answer text.
 const impression=()=>line('M14 66Q30 47 51 67T87 67','#1678bf',9)+
   `<circle cx="92" cy="67" r="41" fill="none" stroke="#bb2433" stroke-width="9"/>`+
   t(96,57,f.stamp,'#ac2531',15)+line('M101 93H163V122H85','#121a23',9);
 const ticket=()=>{
  const base=rect(4,5,174,128,cream)+impression();
  const lens="print-lens-"+(++lensIndex);
  const loupe=(x,y,cy,label)=>`<g transform="translate(211 ${cy})"><g clip-path="url(#${lens})">
    <rect x="-30" y="-30" width="60" height="60" fill="${cream}"/>
    <g transform="scale(2.2) translate(${-x} ${-y})">${impression()}</g></g>
    <circle r="29" fill="none" stroke="${gold}" stroke-width="2"/></g>`+t(260,cy+5,label,gold,14);
  return `<defs><clipPath id="${lens}"><circle r="29"/></clipPath></defs>`+base+loupe(51,67,35,'左')+loupe(124,93,103,'右下');
 };
 const diagram=()=>{
 switch(id+'/'+k){
 case 'press/ink':{
  const swatch=(x,both)=>rect(x-37,7,74,86,cream)+line(`M${x-22} 25l44 49`,'#edb41e',17)+(both?line(`M${x-22} 74l44-49`,'#14744d',17):'');
  return swatch(60,false)+swatch(220,true)+line('M109 50h62m-11-10 11 10-11 10',gold,4)+t(140,79,'乾透',gold,14)+t(60,120,'先印黃')+t(220,120,'再印綠');
 }
 case 'press/paper':return '<g transform="scale(1.55 1)">'+rect(0,0,181,138,cream)+impression()+'</g>';
 case 'press/ticket':return ticket();
 case 'press/track':return pressBench(false,frame);
 case 'press/route':return pressBench(false);
 case 'press/seats':return pressBench(true);
 case 'market/sale':return rect(29,8,222,120,cream)+t(140,42,f.times[0]+'　瑤柱',ink)+line('M46 55H234',ink,1)+t(140,99,f.netMark+'  1 斤',red,31);
 case 'market/legend':return t(140,36,f.netMark+' 扣罐重　'+f.grossMark+' 未扣',gold,19)+t(140,78,'1 斤 = '+f.unit+' 兩',cream,23)+t(140,116,'罐連蓋共 '+f.tare+' 兩',mint,19);
 case 'market/take':{
  const open=rect(10,57,40,40,'#c6d7dd')+line('M11 57H49',cream,3)+rect(53,87,28,8,'#ef8c44');
  return three((x,i)=>rect(x-42,5,84,128,'#244655')+face(x,8,1,39)+t(x,124,[f.times[0],'',f.times[1]][i]))+
   open+scaleAt(90,25,1,open)+rect(96,68,88,55,'#885037')+line('M96 68h88',gold)+
   scaleAt(197,33,.51,tin)+rect(201,88,58,12,'#9badad')+rect(214,90,32,8,ink)+
   arrow(94,52)+arrow(185,52)+t(141,93,name(1),cream,15)+t(140,116,'枱下',cream,14);
 }
 case 'market/gross':return tin+rect(21,107,86,10,'#81989d')+t(182,48,'連罐及蓋')+t(182,91,(f.received+f.tare)+' 兩',mint,28);
 case 'market/cut':return rect(17,34,95,84,'#e0ae76')+face(148,13,2,54)+line('M20 55h30m27 0h32','#872443',10)+line('M45 27L74 78M83 27L54 78','white',4)+t(225,46,f.times[2])+t(190,90,'淨重 '+f.received+' 兩',gold,20);
 case 'tram/noodle':case 'tram/salon':case 'tram/glass':return rect(9,6,262,126,'#73513e')+rect(16,13,248,112,'#537985')+rect(80,23,120,36,cream)+t(140,49,f.words,red,22)+(k==='glass'?dot(45,37,16,gold)+dot(52,31,15,'#537985')+t(46,94,'車外',cream,14)+t(234,94,'車內',cream,14)+
   rect(132,65,12,52,'#c2eff4',1)+rect(144,74,6,33,cream,0)+
   line('M149 85h18l8-9',gold,2)+t(187,81,'字貼',gold,14):rect(23,61,234,59,'#43382f')+rect(33,65,214,7,gold)+
  (k==='salon'?rect(42,76,18,39,'#f7eadc')+line('M43 85l16 -7m-16 19l16 -7m-16 19l16 -7',red,5)+line('M43 91l16 -7m-16 19l16 -7m-16 19l16 -7',blue,4):
  '<path fill="#e9d7aa" d="M35 99h51q-26 36-51 0"/>'+line('M47 94q6 -5 1 -13M60 94q6 -5 1 -13M73 94q6 -5 1 -13',cream,2))+
  t(139,103,k==='salon'?'髮廊':'雲吞舖')+rect(201,77,36,38,'#c47a42')+line('M219 78v36M203 96h32',ink,3));
 case 'tram/log':return cards(f.seats.map(x=>x[1]),f.seats.map(x=>x[0]));
 case 'stage/pin':return rect(10,10,260,118,'#8a162b')+hairpin;
 case 'stage/record':return each([8,144],(x,i)=>t(x+64,23,i?'19:35':'19:30',gold)+
    rect(x,34,128,79,'#975b37')+rect(x+5,40,118,65,'#8a162b')+
    scaleAt(x-9,36,.53,hairpin+line('M87 63v34M160 45v35','#ffffffaa',3)+dot(87,97,5,cream)+dot(160,80,5,cream))+
    t(x+64,130,i?'暗格':'正面',cream,14));
 case 'pitch/display':return t(140,87,'陳列品',gold,60);
 case 'stage/empty':return rect(14,9,252,120,'#975b37')+rect(23,17,234,104,'#fffaf0')+rect(32,27,216,84,'#f3eadc',24);
 case 'stage/sample':return t(70,34,'龍')+t(210,34,'鳳')+line('M44 51Q120 65 40 103M61 50Q136 70 62 108',gold,5)+line('M178 51l21 56M210 51v56M242 51l-20 56',gold,7);
 case 'stage/catch':{
  const tray=(y,col,label)=>rect(110,y,105,22,col)+t(162,y+16,label,ink,14);
  const button=x=>dot(x,29,11,'#657988')+dot(x,29,6,gold)+line(`M${x} 4v12l-4-4m4 4 4-4`,cream,2);
  return t(33,65,'龍柄底',gold)+button(21)+button(48)+t(33,91,'同時按')+
    t(252,64,'鳳柄')+t(252,90,'無掣',mint)+
    t(87,22,'暗格')+t(87,50,'正面')+tray(6,cream,'白托')+tray(33,'#f98176','紅托')+
    line('M126 75q-15-9 0-15m-7-1 8 1-3 6M199 60q15 7 0 15m2-7-3 7 8 1',gold,2)+
    t(87,98,'暗格')+t(87,125,'正面')+tray(81,'#f98176','紅托')+tray(108,cream,'白托');
 }
 case 'stage/carry':return each([70,210],(x,i)=>face(x,4,i,36)+rect(x-57,41,114,20,'#b47537')+each([-34,34],a=>rect(x+a-14,13,28,35,i?'#a690d5':mint)+rect(x+a-12,36,24,31,'#f2ba8a',7))+(i?line('M190 61l13 33M210 61v33M230 61l-13 33',gold,5):line('M54 61Q100 76 52 94M70 61Q116 76 68 94',gold,4))+t(x,120,name(i)));
 case 'pitch/target':case 'pitch/veil':return rect(77,6,126,126,'#376075')+line('M119 6v126M161 6v126M77 48h126M77 90h126',mint,1)+dot(k==='veil'?140:182,69,13,gold)+t(38,74,k==='veil'?'前幕':'後靶');
 case 'pitch/rail':{
  // Same centreline and 42-unit horizontal pitch as the recording grids.
  const row=y=>line(`M77 ${y}h126M119 ${y-6}v12M161 ${y-6}v12`,mint,3);
  return line('M140 10v105',gold,1)+row(21)+row(68)+
   three((x,i)=>dot(98+42*i,115,8,cream))+t(35,26,'後靶')+t(35,73,'前幕')+t(35,120,'槍口')+
   t(240,49,'俯視',mint)+t(240,92,'↑ 向前',mint);
 }
 case 'pitch/seats':return line('M6 34H274',mint,4)+three((x,i)=>
    rect(x-16,18,32,28,'#658495')+dot(x,32,10,ink)+dot(x,32,5,gold)+
    face(x,52,i,48)+t(x,122,['左','中','右'][i]+' '+name(i),cream,15));
 case 'reef/weights':return each([f.west,f.east],(n,i)=>rect(8+i*136,12,128,112,cream)+t(72+i*136,41,i?'東灘':'西堤',ink)+t(72+i*136,68,f.times[i],ink)+t(72+i*136,105,n+' kg',red,23));
 case 'reef/voyage':return three((x,i)=>
    line(`M${x-36} 73l10 21h52l10-21Z`,cream,3)+line(`M${x-34} 100h68`,blue,3)+
    (i?rect(x-31,47,35,24,mint)+t(x-14,65,'西',ink,14):'')+
    (i===2?rect(x+5,47,25,24,gold)+t(x+18,65,'東',ink,14):'')+
    t(x,27,['出發','西堤','東灘'][i]))+arrow(95,22)+arrow(185,22)+t(140,126,'按來源分色 · 全艙過磅',mint,14);
 case 'reef/claim':return rect(10,11,260,116,'#ffdf7e')+t(140,44,'預印領隊　'+name(0),ink)+t(140,93,(f.west+f.east)+' 公斤',ink,28);
 case 'reef/copies':return rect(9,13,126,112,'white')+rect(145,13,126,112,'#ffc7ce')+t(72,48,'白聯',ink)+t(208,48,'粉聯',ink)+line('M26 98h92M162 98h92',ink,1)+t(208,89,f.west+f.east,'#62688d',26)+t(208,118,'公斤',ink,14);
 case 'reef/handover':{
  const paper=['#fffaf4',gold,'#ffc7ce'];
  return three((x,i)=>t(x,21,f.times[i+2])+t(x,126,f.crew[i])+
    each([2,1,0],j=>j<i?'':rect(x-34,43+10*j,68,40,paper[j],1)+line(`M${x-34} ${83+10*j}h68`,ink,1))+
    line(`M${x+22} 53v-23l-5 5m5-5 5 5`,red,3)+t(x-5,69+10*i,['白聯','黃聯','粉聯'][i],ink,15));
 }
 case 'kiln/bowl':return '<ellipse cx="86" cy="68" rx="78" ry="59" fill="#fffff2" stroke="#4687bf" stroke-width="6"/>'+
  t(86,77,f.word,'#144fa2',23)+line('M38 41Q65 12 121 29','#a5e2e8',5)+
  line('M130 70l47-20m-47 20 47 35','#86aaa8',1.5)+rect(177,69,95,36,cream)+rect(177,49,95,20,mint)+
  rect(195,69,57,8,'#185196')+t(224,34,'筆畫截面')+t(224,126,'透明釉',mint,14);
 case 'kiln/leaflet':return panel('義賣 · 首件拍品','私人題字即退件');
 case 'kiln/sample':return each([76,204],(x,i)=>rect(x-54,77,108,25,cream)+rect(x-54,60,108,17,mint)+rect(x-25,i?53:77,50,7,'#185196')+t(x,35,i?'後補':'先寫'))+t(140,126,'淺綠層 ＝ 透明釉',mint);
 case 'kiln/shift':return three((x,i)=>t(x,23,[f.start,'彩繪',f.end][i])+
   (i===1?face(x,35,1,61):i===0?dot(x,67,33,blue)+dot(x,67,29,'white'):
    rect(x-32,39,64,52,'#ac6954')+rect(x-23,51,46,40,ink)+line('M208 92h44M211 57h38',mint,5))+
   t(x,121,['全白',name(1),'封釉'][i]))+arrow(95,68)+arrow(185,68);
 case 'broth/mock':case 'broth/draw':return cards(['雙耳','單耳','無耳'],k==='mock'?['月記','榕記','橋記']:['榕記','月記','橋記']);
 case 'broth/award':return pots(['榕記','月記','橋記']);
 case 'broth/news':return pots(['月記','榕記','橋記']);
 case 'broth/uniform':return three((x,i)=>pockets(x,i===0,i!==2)+t(x,110,name(i)));
 case 'broth/clip':{
  const sleeve=(x,y)=>rect(x,y,33,25,'#814052')+line(`M${x} ${y+8}h33m-33 9h33M${x+9} ${y}v25m12-25v25`,cream,1.8)+rect(x+31,y+3,24,18,'#ebaf80',7);
  const clasp=(x,y)=>dot(x,y,6,ink)+dot(x,y,4,gold);
  return rect(6,6,126,96,'#32505c')+rect(19,47,44,34,cream)+rect(77,47,44,34,cream)+
   sleeve(10,12)+clasp(59,37)+clasp(80,37)+line('M28 88h78l-5-5M107 94H29l5 5',mint,2)+
   rect(151,6,122,96,'#ba8961')+line('M194 51h66v43h-66z',ink,4)+
   sleeve(160,22)+clasp(207,48)+clasp(223,48)+line('M216 56v26l-6-6m6 6 6-6',ink)+
   t(68,124,f.swap+' 解扣')+t(213,124,'放入袋');
 }
 case 'ferry/callFrame':
 case 'ferry/mural':{
  // Order in the painted mural, not a map of the alarm circuits.
  const video=k==='callFrame';
  const dolphin=(x,y,z,flash)=>`<g transform="translate(${x} ${y}) scale(${z} ${Math.abs(z)})">
    <path fill="#81b7d4" stroke="#bedcea" stroke-width="2" d="M0 0Q-15-24-55-21L-71-32L-67-17Q-95-6-101 24L-115 20L-105 30L-87 26L-97 22Q-65-8-45 0L-32 14L-35 1L8 5Q15 1 0 0Z"/>
    <circle cx="-12" cy="-6" r="6" fill="${flash?'#ff5147':f.alarm}" stroke="#121c25" stroke-width="2"/>
    ${flash?line('M-12 -17v-12M-23 -15l-9-9M-1 -15l10-10M-2 3l11 9M-12 5v13M-23 3l-10 9','#ffe08b',4):''}
   </g>`;
  const wall=dolphin(99,85,.73,video)+dolphin(129,60,-1.18,false)+line('M12 116q14-9 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0',blue,3);
  if(!video)return wall;
  return rect(4,4,79,130,'#345768')+t(44,26,f.eyes[1][0],gold)+face(44,36,0,66)+t(44,124,name(0))+
   scaleAt(89,36,.67,wall)+t(179,30,f.ring+'　視像掃過壁畫',cream,14);
 }
 case 'ferry/sail':return line('M10 103h257',blue,4)+
   '<path fill="#ccdadc" d="M53 60H234L200 95H65Z"/>'+rect(79,31,75,29,'#8ab6cc')+rect(86,37,60,14,ink)+
   line('M206 59V33',cream)+dot(206,26,14,f.sail)+t(142,127,'船頭 · 離岸訊號');
 case 'ferry/panel':return each(f.eyes,([side,size],i)=>{
   const y=35+68*i;
   return rect(5,y-30,270,60,'#213b4d')+t(31,y+6,side,gold)+
    line(`M69 ${y-16}v10l-11 16h22l-11-16`,'#ff9986',4)+
    line(`M91 ${y}h68l-6-6m6 6-6 6`,mint,2)+dot(181,y,i?16:9,f.alarm)+
    t(234,y+6,size+'海豚眼');
 });
 case 'ferry/gate':{
  const person=(x,y,col)=>dot(x,y,7,col)+rect(x-10,y+9,20,13,col,6);
  return each([1,0],(j,i)=>{
    const x=67+136*i;
    return rect(x-61,5,122,72,'#25485d')+t(x,25,f.eyes[j][0]+' · 1 人')+person(x,43,mint)+
     line(`M${x-60} 78h43m34 0h43`,cream,4)+line(`M${x} 94v-19l-5 6m5-6 5 6`,mint,2)+
     line(`M${x-42} 38v10l-9 13h18l-9-13`,'#f69282',3);
  })+line('M135 3v79',cream,5)+t(65,121,f.entry+' 入閘',mint,14)+
   rect(229,81,32,20,'#ba5250')+t(245,96,'掣',cream,14)+person(218,108,gold)+line('M226 122l18-21',gold,4)+t(168,117,'閘外',gold,15);
 }
 case 'estate/cam':return three((x,i)=>rect(x-42,6,84,125,'#254454')+
  (i===0?dot(27,23,9,gold)+line('M37 35l20-19 21 19m-36-4v14h30V31','#ff9071'):
   i===1?each([0,1,2],j=>line(`M${106+23*j} 27l11-11 11 11-11 11z`,mint,3)):
   rect(198,12,64,29,'#3a779a')+dot(229,26,9,gold)+line('M221 26l-8-6v12Z',gold))+
   face(x,46,i,54)+t(x,121,name(i),cream,15))+t(140,154,f.enter+' · 三入口同步',gold,15);
 case 'estate/shutter':return each([f.sealed,f.check],(a,i)=>{
  const x=72+i*136;
  return rect(x-61,7,122,96,'#57666a')+each([18,31,44,57],y=>line(`M${x-61} ${y}h122`,ink,2))+
    rect(x-61,73,122,30,'#9d8866')+line(`M${x-61} 72h122`,ink)+rect(x-20,46,40,51,gold,1)+
    t(x,66,f.gate,ink,14)+line(`M${x-12} 79l6-5 5 14 12-12`,red,2)+t(x,126,a);
 });
 case 'estate/list':return rect(25,14,244,118,'#ba9f76')+rect(12,7,244,118,cream)+dot(28,21,4,ink)+dot(28,47,4,ink)+
  t(141,36,'巡查表',ink)+t(136,70,f.fake+'　'+f.gate+' 已升起',red)+t(76,109,'簽名',ink,14)+line('M102 110h130',ink,1);
 case 'estate/mail':return rect(15,11,112,95,'#456170')+line('M32 30h78',ink,7)+t(72,60,f.box,gold,22)+
  rect(29,68,84,31,'#86bcca')+line('M39 90l12-15m-4 17 12-15',cream,2)+rect(10,45,24,14,gold)+
  rect(154,11,92,95,'#546a71')+rect(165,23,81,73,ink)+line('M246 25l25 10v71l-25-10Z',cream,3)+
  t(71,128,'正面')+t(207,128,'背門 · 東廊');
 case 'light/phone':return three((x,i)=>rect(x-42,6,84,126,'#345260')+
  face(x-8,13,i,60)+rect(x+18,39,18,65,'#e5b38b',8)+rect(x+13,59,28,27,cream)+
  t(x+27,80,f.worn[i],ink,20)+dot(x+33,62,2,red)+t(x,122,name(i)));
 case 'light/panel':return t(140,26,'大榜 · '+f.mode+' 模式',mint)+
  rect(12,42,110,48,'#081823')+rect(158,42,110,48,'#081823')+arrow(140,66)+
  t(67,75,f.net+' g',gold,23)+t(213,75,f.total+' g',gold,23)+t(140,119,f.update+' 復光');
 case 'light/box':return rect(9,10,116,118,cream)+t(67,34,f.mounted,ink)+t(67,60,name(2),ink)+
   t(45,103,'交還',ink)+rect(76,82,31,31,'#c2b392')+line('M81 96l9 9 12-19','#176949',4)+
   rect(146,15,122,108,'#607781')+rect(158,26,98,55,'#0c1b25')+t(207,109,f.bag,gold,20)+
   line('M236 93v-8a9 9 0 0 1 18 0',gold)+rect(230,92,22,19,gold);
 case 'light/cord':return line('M12 20H125M155 20H268',cream,7)+line('M69 24v35','#ff705d',4)+
  rect(32,58,74,43,'#dba661')+rect(48,54,42,11,'#c95140')+t(69,89,f.bag,ink,20)+
  line('M13 105h17M155 105h17',blue,6)+arrow(137,65)+t(69,128,f.extra+' g')+
  rect(164,43,94,43,'#091c26')+t(211,72,f.net+' g',mint,20)+t(211,126,'卸袋即讀');
 case 'light/drum':return rect(29,46,120,56,'#923f34')+rect(27,39,124,14,cream)+
   line('M37 22l87 9M57 13l80 11',gold,5)+rect(13,5,151,105,'#a6edef33')+
   line('M13 110V6H164V110Z',mint,3)+line('M24 43l28-29m-27 39 29-29',cream,2)+
   rect(142,73,37,52,gold)+t(161,103,'封',ink)+t(225,53,f.sealed)+t(225,82,'透明罩',mint);
 case 'light/spot':return rect(60,8,205,83,'#a4cacb')+rect(7,50,40,23,'#977554')+dot(45,61,6,gold)+
  '<path fill="#fff7be5e" d="M47 58L127 15V86L47 64Z"/>'+t(163,43,'何師傅打鼓',ink)+
  t(163,70,'早場綵排',ink)+t(140,121,c.items.spot.body.slice(0,8)+' – '+f.blackout);
 case 'kite/reel':return t(35,76,f.towards,cream,20)+t(245,76,f.wind,cream,20)+
  line('M65 40h148l-13-11m13 11-13 11',gold,4)+t(140,25,'箭咀',gold)+
  line('M214 96H65l13-11m-13 11 13 11',mint,4)+t(140,122,'氣流',mint);
 case 'tea/mirror':return line('M89 17H191',mint,7)+
   line('M29 105L140 17L251 105M29 105L68 65',gold,2)+
   line('M29 105h222','#91aaba',1)+rect(123,87,34,36,'#774637')+t(140,111,'柱')+
   rect(9,94,40,22,'#6a8692')+dot(32,105,8,ink)+rect(234,90,33,29,'#ad6f46')+
   rect(13,48,61,22,'#537c87')+t(43,64,'收銀機',cream,14)+t(34,133,'鏡頭',cream,14)+
   t(251,134,'樽',cream,14)+t(220,22,'平面鏡',mint,14);
 case 'tea/phone':return three((x,i)=>
   rect(x-36,8,72,85,'#36586b')+face(x,14,i,46)+each([-30,20],dx=>rect(x+dx,27,11,57,'#f3b887',6))+
   rect(x+(f.wrists[i]==='右'?-33:18),44,16,12,f.band)+t(x,113,name(i)+' · '+f.wrists[i],cream,14))+
   t(140,132,f.photo+' 正面 · 按本人左右',gold,13)+
   rect(9,141,262,68,'#2c4852')+t(46,171,f.open,gold,16)+t(46,194,name(1))+
   face(106,148,1,54)+rect(188,166,51,38,red,1)+rect(143,177,48,14,'#f3b887',6)+
   '<path d="M188 160l9-6 8 4 9-8 9 5 16-8v6l-17 8-9-5-9 8-8-4-8 6Z" fill="#d65743"/>'+
   rect(229,146,32,14,'#f3b887',6)+t(214,191,f.cash,gold,17);
 case 'school/video':{
   const speaker=(x,y)=>rect(x,y,40,33,'#061822')+dot(x+20,y+17,13,'#879ca5')+dot(x+20,y+17,7,ink);
   return rect(5,9,270,122,'#355466')+speaker(12,15)+t(158,36,f.camera+'　'+f.played,gold,18)+
    each([88,193],(x,i)=>face(x,43,i,62)+t(x,125,name(i)));
 }
 case 'school/excerpt':return rect(9,13,118,91,'#355466')+rect(14,18,32,26,ink)+dot(30,31,10,'#879ca5')+dot(30,31,5,ink)+
  line('M12 16H48V46H12ZM48 16L175 12M48 46L175 103',gold,2)+
  rect(175,12,96,91,ink)+dot(223,58,38,'#879ca5')+dot(223,58,21,ink)+t(66,125,f.camera)+t(220,125,f.excerpt,cream,14);
 case 'cinema/print':return rect(39,9,202,120,cream,0)+
  '<path d="M170 9H241V80Z" fill="#b33838"/>'+t(112,81,'紀念版',ink)+t(138,109,f.print,ink,15);
 case 'cinema/film':return three((x,i)=>{
  const col=2-i;
  return rect(x-41,7,82,122,'#324c55')+rect(x-41,7,11,87,'#af4348')+rect(x+30,7,11,87,'#af4348')+
    face(x,22,col,54)+t(x,119,name(col))+
    (i===2?rect(x-21,75,42,17,cream,0):'');
 })+arrow(95,88)+arrow(185,88)+
  rect(6,136,268,75,'#254556')+t(41,158,'畫師',cream,14)+rect(8,169,67,17,'#ebb890',7)+
  rect(59,164,57,27,cream,1)+t(87,184,'№ '+f.ticket,ink)+line('M121 154v48',gold,1)+
  rect(127,153,64,47,cream,0)+line('M127 153v47',red,2)+
  rect(185,170,41,17,'#ebb890',7)+face(247,151,0,46)+t(87,206,'票尾',cream,13);

 default:throw Error(id+'/'+k);
 }
 };
 return `<svg viewBox="0 0 280 ${height}" aria-hidden="true">${rect(0,0,280,height,ink)}${diagram()}</svg>`;
}
