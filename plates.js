'use strict';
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
 // Use the witness sheet itself for a labelled seating reconstruction.
 const lineup=(labels,order)=>three((x,i)=>{
  const [sheet,row]=c.visual.cast, col=order[i];
  return rect(x-42,5,84,128,'#315263')+
   `<image href="art/${sheet}.webp" x="${x-31-col*62}" y="${34-row*62}" width="186" height="248" preserveAspectRatio="none" style="clip-path:inset(${row*62}px ${(2-col)*62}px ${(3-row)*62}px ${col*62}px)"/>`+
   t(x,26,labels[i],gold)+t(x,120,name(col));
 });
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
 case 'market/take':return tin+rect(12,76,256,49,'#694c3d')+t(182,32,f.times[0]+' – '+f.times[1],mint,16)+t(182,60,name(1)+'　包裝枱')+t(140,107,'櫃沿遮擋',gold);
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
 case 'stage/catch':return rect(74,27,133,34,red)+rect(74,71,133,34,'white')+t(140,51,'暗格')+t(140,95,'正面',ink)+dot(32,61,7,gold)+dot(51,61,7,gold)+t(41,97,'龍')+t(240,97,'鳳');
 case 'stage/carry':return each([70,210],(x,i)=>rect(x-57,41,114,20,'#b47537')+each([-34,34],a=>rect(x+a-14,13,28,35,i?'#a690d5':mint)+rect(x+a-12,36,24,31,'#f2ba8a',7))+(i?line('M190 61l13 33M210 61v33M230 61l-13 33',gold,5):line('M54 61Q100 76 52 94M70 61Q116 76 68 94',gold,4))+t(x,120,name(i)));
 case 'pitch/target':case 'pitch/veil':return rect(77,6,126,126,'#376075')+line('M119 6v126M161 6v126M77 48h126M77 90h126',mint,1)+dot(k==='veil'?140:182,69,13,gold)+t(38,74,k==='veil'?'前幕':'後靶');
 case 'pitch/rail':return line('M140 12v105',gold,1)+line('M80 21h120M80 67h120',mint,4)+three((x,i)=>dot(80+60*i,115,9,cream))+t(35,26,'後靶')+t(35,72,'前幕')+t(35,121,'槍口');
 case 'pitch/seats':return lineup(['左','中','右'],[0,1,2]);
 case 'reef/weights':return each([f.west,f.east],(n,i)=>rect(8+i*136,12,128,112,cream)+t(72+i*136,41,i?'東灘':'西堤',ink)+t(72+i*136,68,f.times[i],ink)+t(72+i*136,105,n+' kg',red,23));
 case 'reef/voyage':return panel('西堤　→　東灘','全艙過磅 · 未卸貨');
 case 'reef/claim':return rect(10,11,260,116,'#ffdf7e')+t(140,44,'預印領隊　'+name(0),ink)+t(140,93,(f.west+f.east)+' 公斤',ink,28);
 case 'reef/copies':return rect(9,13,126,112,'white')+rect(145,13,126,112,'#ffc7ce')+t(72,48,'白聯',ink)+t(208,48,'粉聯',ink)+line('M26 98h92M162 98h92',ink,1)+t(208,89,f.west+f.east,'#62688d',26)+t(208,118,'公斤',ink,14);
 case 'reef/handover':return three((x,i)=>rect(x-41,10,82,118,[cream,gold,'#ffc7ce'][i])+t(x,36,f.times[i+2],ink)+t(x,72,f.crew[i],ink)+t(x,108,['白聯','黃聯','粉聯'][i],ink));
 case 'kiln/bowl':return '<ellipse cx="140" cy="70" rx="115" ry="58" fill="#fffff2" stroke="#4687bf" stroke-width="7"/>'+t(140,82,f.word,'#144fa2',27)+line('M60 88Q119 49 214 62','#ffffff80',8);
 case 'kiln/leaflet':return panel('義賣 · 首件拍品','私人題字即退件');
 case 'kiln/sample':return each([76,204],(x,i)=>rect(x-54,77,108,25,cream)+rect(x-54,60,108,17,mint)+rect(x-25,i?53:77,50,7,'#185196')+t(x,35,i?'後補':'先寫'))+t(140,126,'淺綠層 ＝ 透明釉',mint);
 case 'kiln/shift':return cards([f.start,'彩繪',f.end],['全白',name(1),'封釉']);
 case 'broth/mock':case 'broth/draw':return cards(['雙耳','單耳','無耳'],k==='mock'?['月記','榕記','橋記']:['榕記','月記','橋記']);
 case 'broth/award':return pots(['榕記','月記','橋記']);
 case 'broth/news':return pots(['月記','榕記','橋記']);
 case 'broth/uniform':return three((x,i)=>pockets(x,i===0,i!==2)+t(x,110,name(i)));
 case 'broth/clip':return pockets(78,false,true)+dot(76,55,4,gold)+dot(85,55,4,gold)+t(188,51,f.swap)+t(184,103,'解扣 → 換牌',gold);
 default:throw Error(id+'/'+k);
 }
 };
 return `<svg viewBox="0 0 280 138" aria-hidden="true">${rect(0,0,280,138,ink)}${diagram()}</svg>`;
}
