'use strict';
// Crop the identical witness portrait used in the interview.
function evidenceFace(id,i,x,y,w){
 const b=world[id];
 const [sheet,row,n]=b.cast||(b.sheet!==undefined?['more',b.sheet,4]:['faces',b.old,3]);
 return `<image href="art/${sheet}.webp" x="${x-i*w}" y="${y-row*w}" width="${w*3}" height="${w*n}" preserveAspectRatio="none" style="clip-path:inset(${row*w}px ${(2-i)*w}px ${(n-row-1)*w}px ${i*w}px)"/>`;
}
// Case-specific evidence diagrams. Coordinates are in the player's viewing direction.
let lensIndex=0;
function fieldPlate(id,k,c){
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
 // Both cameras face the same wall. Only the photo resolves identities.
 const pressBench=photo=>{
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
  return anchors+bench+three((x,i)=>{
   const pos=rect(x-28,39,56,20,ink)+t(x,54,f.seats[heads[i]],gold,14);
   if(photo){
    const [sheet,row]=c.visual.cast,col=heads[i],w=48;
    return pos+rect(x-27,60,54,54,brass)+
     `<image href="art/${sheet}.webp" x="${x-24-col*w}" y="${63-row*w}" width="144" height="192" preserveAspectRatio="none" style="clip-path:inset(${row*w}px ${(2-col)*w}px ${(3-row)*w}px ${col*w}px)"/>`+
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
 case 'market/cut':return rect(17,34,95,84,'#e0ae76')+line('M20 55h30m27 0h32','#872443',10)+line('M45 27L74 78M83 27L54 78','white',4)+t(190,49,f.times[2])+t(190,90,'淨重 '+f.received+' 兩',gold,20);
 case 'tram/noodle':case 'tram/salon':case 'tram/glass':return rect(9,6,262,126,'#73513e')+rect(16,13,248,112,'#537985')+rect(80,23,120,36,cream)+t(140,49,f.words,red,22)+(k==='glass'?dot(45,37,16,gold)+dot(52,31,15,'#537985')+t(140,101,'月牙窗 · 內側'):rect(23,61,234,59,'#43382f')+rect(33,65,214,7,gold)+
  (k==='salon'?rect(42,76,18,39,'#f7eadc')+line('M43 85l16 -7m-16 19l16 -7m-16 19l16 -7',red,5)+line('M43 91l16 -7m-16 19l16 -7m-16 19l16 -7',blue,4):
  '<path fill="#e9d7aa" d="M35 99h51q-26 36-51 0"/>'+line('M47 94q6 -5 1 -13M60 94q6 -5 1 -13M73 94q6 -5 1 -13',cream,2))+
  t(139,103,k==='salon'?'髮廊':'雲吞舖')+rect(201,77,36,38,'#c47a42')+line('M219 78v36M203 96h32',ink,3));
 case 'tram/log':return cards(f.seats.map(x=>x[1]),f.seats.map(x=>x[0]));
 case 'stage/record':return rect(14,9,252,120,'#975b37')+rect(23,17,234,104,'#8a162b')+hairpin+line('M87 63v34M160 45v35','#ffffff90',2)+dot(87,97,4,cream)+dot(160,80,4,cream);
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
 default:throw Error(id+'/'+k);
 }
 };
 return `<svg viewBox="0 0 280 138" aria-hidden="true">${rect(0,0,280,138,ink)}${diagram()}</svg>`;
}
