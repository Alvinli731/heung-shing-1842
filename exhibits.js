'use strict';
const exhibit = (() => {
 // Render annotations from the same facts as the transcript.
 const esc = value => String(value).replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
 })[c]);
 const rows=(list,fn)=>list.map(fn).join('');
 const line=(x,y,t,fill='#eef6ff',size=15,anchor='middle')=>
  `<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-size="${size}">${esc(t)}</text>`;
 const plate=(content,height=138)=>
  `<svg viewBox="0 0 280 ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${content}</svg>`;
 const chip=t=>`<strong class="fac-chip">${esc(t)}</strong>`;
 const table=(heads,data)=>`<table><thead><tr>${rows(heads,h=>`<th scope="col">${esc(h)}</th>`)}</tr></thead><tbody>${rows(data,row=>`<tr>${rows(row,text=>`<td>${esc(text)}</td>`)}</tr>`)}</tbody></table>`;
 const icons={
  memo:'M5 4h14v12l-4 4H5z M15 20v-4h4 M8 8h8 M8 12h5',
  receipt:'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h6',
  log:'M3 5h18v14H3z M3 10h18 M3 15h18 M10 5v14',
  video:'M3 6h12v12H3z M15 11l6-4v10l-6-4z',
  photo:'M3 5h18v14H3z M4 18l6-7 4 4 3-3 4 4 M16 9h.1',
  chat:'M3 5h18v12H9l-5 4v-4H3z M7 9h10 M7 13h7',
  blueprint:'M5 3v18 M3 5h18 M19 3v18 M3 19h18 M10 14l5-5 M10 9h5v5',
  audio:'M3 10v4 M7 6v12 M12 3v18 M17 8v8 M21 10v4',
  ticket:'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4z M15 7v2 M15 11v2 M15 15v2',
  report:'M4 4h16v16H4z M8 9h8 M8 13h8 M8 17h4'
 };
 const glyph=style=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[style]}"/></svg>`;
 const category=a=>{
  if(a.style&&Object.hasOwn(icons,a.style))return a.style;
  const name=a.title;
  if(/訊息|對話|聊天/.test(name))return 'chat';
  if(/背頁|守則|規則|店規|場刊|備忘|便條|筆記/.test(name))return 'memo';
  if(/流水紙|紙本|點算紙|收據|印刷單/.test(name))return 'receipt';
  if(/寄存紙|票仔/.test(name))return 'ticket';
  if(/原聲|錄音|通話|剪接/.test(name))return 'audio';
  if(/原片|錄影|全景片|投影機/.test(name))return 'video';
  if(/相簿|即影即有|比對相|近照|核對相/.test(name))return 'photo';
  if(/圖|分路|牆鏡|指引/.test(name))return 'blueprint';
  if(/門禁|控制台|記錄|日誌/.test(name))return 'log';
  return 'report';
 };
 const textBody=(style,body)=>{
  if(style==='chat'){
   const lines=body.split('\n');
   const speaker=t=>t.split('：「')[0].replace(/^[\d:]+\s*/,'');
   return rows(lines,(line,i)=>{
    const pos=line.indexOf('：「');
    const outgoing=pos<0?i%2:speaker(line)!==speaker(lines[0]);
    return `<div class="fac-bubble${outgoing?' outgoing':''}">${pos<0?esc(line):`<strong>${esc(line.slice(0,pos))}</strong>${esc(line.slice(pos))}`}</div>`;
   });
  }
  return esc(body).replace(/(\d{2}:\d{2}(?::\d{2})?(?:–\d{2}:\d{2})?)/g,'<time>$1</time>');
 };

 function coast(picture){
  return plate(`
   <rect width="280" height="156" fill="#e3d4b3"/>
   <circle cx="65" cy="48" r="25" fill="#cf7756"/>
   <path d="M0 58L23 49 59 66 82 52 97 61 122 47 147 63 162 59 186 74 241 62 280 70V156H0Z" fill="#8f9e96"/>
   <path d="M0 66L26 74 43 71 113 89 168 78 199 86 247 79 280 87V156H0Z" fill="#526963"/>
   <path d="M0 90H280V156H0Z" fill="#345361"/>
   <g stroke="#ede4ca" fill="none" stroke-width="1" opacity=".65">
    <path d="M0 94h40m4 0h34m4 0h90m15 0h40m9 0h45M0 146h60m8 0h100m9 0h10m3 0h100M0 119h20m60 0h24m9 0h50m17 0h100"/>
    <path d="M52 97h24m-36 3h50m-38 5h20M130 135h80m-70 6h38M22 134h59m-50 4h38"/>
   </g>
   ${picture.kite?`<path fill="none" stroke="#2e3030" stroke-width="1.5" d="M132 44q22 10 43 0t33-7"/>
    <path fill="#9e3429" stroke="#472b23" stroke-width="1.8" d="M132 12L150 23 132 44 114 23Z"/>
    <path stroke="#f9db86" stroke-width="1.1" d="M132 13V42 M115 23H149"/>`:''}
   <g transform="${picture.lighthouse==='right'?'':'translate(280 0) scale(-1 1)'}">
    <path d="M204 100L218 88 239 85 246 79 265 74 280 78V104Z" fill="#253638"/>
    <path d="M233 86L237 46H249L253 86Z" fill="#f9efcb" stroke="#253638" stroke-width="1.5"/>
    <path d="M236 58H250L251 68H235Z" fill="#a04031"/>
    <path d="M233 46H253M237 45V37H249V45" stroke="#253638" stroke-width="3" fill="#ffc764"/>
    <path d="M233 36L243 29 253 36Z" fill="#a04031"/>
   </g>
   ${rows(Array.from({length:picture.boats}),(_,i)=>`<g transform="translate(${26+105*i},${126+3*(i%2)})" stroke="#17272d" stroke-width="1.5">
     <path fill="#c39b69" d="M0-9H52L44 0H8Z"/><rect x="8" y="-19" width="21" height="10" fill="#e8dec5"/>
     <path fill="none" d="M5-20H32M14-17v4M21-17v4M36-9V-36M31-30H47L41-10"/>
    </g>`)}`,156);
 }

 function estatePlan({paths,gate}){
  const exits=[...new Set(paths.map(row=>row[2]))];
  const px=i=>49+91*i;
  const exitX=exit=>{
   const branches=paths.flatMap((row,i)=>row[2]===exit?[px(i)]:[]);
   return branches.reduce((a,b)=>a+b,0)/branches.length;
  };
  return plate(`
   ${rows(paths,([,,end,color],i)=>`<path fill="none" stroke="${esc(color)}" stroke-width="4" d="M${px(i)} 116V22H${exitX(end)}"/>`)}
   ${rows(exits,t=>`<rect x="${exitX(t)-31}" y="8" width="62" height="27" fill="#132937" stroke="#b8cdd3"/>${line(exitX(t),27,t)}`)}
   <rect x="${px(2)-28}" y="39" width="56" height="20" fill="#142631" stroke="${esc(paths[2][3])}" stroke-dasharray="3 2"/>
   ${line(px(2),54,gate,paths[2][3],14)}
   ${rows(paths,([stair,landmark,,color],i)=>`
    <rect x="${px(i)-36}" y="66" width="72" height="22" fill="#132733"/>
    ${line(px(i),82,landmark)}<rect x="${px(i)-27}" y="102" width="54" height="26" rx="4" fill="${esc(color)}"/>
    ${line(px(i),120,stair,'#182730',15)}`)}`);
 }

 function ferryPanel({eyes,alarm}){
  return plate(rows(eyes,([side,scale],i)=>`
   <g transform="translate(0 ${39+i*61})">
     <path fill="none" stroke="#92aec1" stroke-width="2" d="M79 0H186M97 -5l6 5 -6 5M159 -5l6 5 -6 5"/>
     <rect x="15" y="-17" width="72" height="34" rx="4" stroke="#f6ba7a" fill="#172d37"/>
     ${line(51,5,side+'手柄','#ffd197')}
     <circle cx="185" cy="0" r="6" fill="${esc(alarm)}" stroke="#ffaba5"/>
     ${line(231,5,scale+'海豚眼')}
   </g>`)+`<path stroke="#9fbed088" stroke-dasharray="4 4" d="M16 69H264"/>`);
 }

 function teaCamera(f){
      return plate(`
        <path fill="#334449" d="M0 0H280V138H0z"/>
        <path fill="#53605e" d="M0 95 280 85V138H0z"/>
        <path fill="#1c2b30" d="M8 67H85V81L88 99V119H8z"/>
        <rect x="13" y="72" width="68" height="19" rx="1" fill="#10181a"/>
        ${line(47,86,f.time,'#a8ecd1',15)}
        <path stroke="#919991" stroke-width="3" stroke-dasharray="6 4" d="M16 98H82M16 105H86"/>
        <rect x="90" y="3" width="187" height="134" rx="4" fill="#213439" stroke="#adc6c2" stroke-width="2"/>
        <g class="reflection"><g stroke="#c5dcd3">
          <path fill="#78948f" fill-opacity=".58" d="M196 49H254V57Q265 63 265 73V118Q265 126 257 126H193Q185 126 185 118V73Q185 63 196 57z"/>
          <path fill="#33494c" d="M191 43H259V51H191Z"/>
          <path fill="#ac4141" d="M204 65H245V120H204Z" transform="rotate(-13 225 95)"/>
          <rect x="189" y="84" width="72" height="22" fill="#dae3d6"/>
          <path fill="none" d="M193 68V77M193 108V117"/>
        </g>
        <g transform="translate(450 0) scale(-1 1)">${line(225,101,f.label,'#263533',18)}<g transform="rotate(13 225 95)">${line(225,81,f.gift,'#ffdc88',15)}</g></g>
        <g transform="${f.wrists[0]==='右'?'':'translate(254 0) scale(-1 1)'}"><path fill="#d2b599" stroke="#6a5950" stroke-width="1.4" stroke-linejoin="round" d="M118 141L123 104Q119 95 107 85L92 66Q89 58 97 59Q102 59 113 70L107 31Q107 23 114 24Q118 24 119 30L125 57L124 18Q125 10 132 12Q136 12 136 18L137 55L141 23Q141 17 147 18Q152 18 152 25L149 58L155 38Q158 33 162 34Q167 36 165 43L160 81Q158 94 153 102L157 141Z"/>
        <path fill="none" stroke="#937865" d="M115 73Q132 75 133 94M121 65Q135 71 154 67M139 88Q143 78 155 79"/>
        <path fill="${esc(f.band)}" stroke="#9dbfee" stroke-width="1.5" d="M120 102Q138 106 155 101L156 113Q138 118 119 114Z"/>
        </g></g><circle cx="15" cy="15" r="4" fill="#ff8276"/>
        ${line(26,20,'REC','#fff',13,'start')}${line(267,20,f.time,'#fff',13,'end')}
        `);
 }
 function ticketEdge({ticket}){
      const cut='M25 66l13 5 10 -8 15 7 6 -2 21 -1 11 8 9 -7 8 1 13 -6 4 1 9 9 11 -3 12 -7 9 5 12 -1 10 5 9 -8 9 -1 6 7 14 1 9 -7 10 2';
      return plate(`
        <path fill="#ebd6ad" d="${cut}V11H25Z"/>
        <path fill="#ead2a0" transform="translate(0 5)" d="${cut}V123H25Z"/>
        <path d="M37 58V23H243V56M37 86V116H243V86" fill="none" stroke="#ab7848"/>
        ${line(140,47,'印 刷 品','#7d4628',16)}
        ${line(140,107,'№ '+ticket,'#793526',23)}
        <path fill="none" stroke="#355e8d" stroke-width="2" d="M56 58l4 10m2 5 4 10M150 60l-6 12m-2 5 -5 10M204 53l8 10m2 5 6 9"/>
      `);
    }

 function clockClips(f) {
  // Clip lengths are read directly from the source timestamps.
  const seconds=s=>s.split(':').reduce((n,x)=>60*n+Number(x),0);
  return `<div class="fac-tracks">${rows(f.cuts,range=>{
    const [start,end]=range.split('–').map(seconds);
    return `<div style="flex:${end-start}"><span>${esc(range)}</span></div>`;
  })}</div>`;
 }

 // These drawings are also used for the small details on the location sheets.
 function dial(time){
  const [h,m]=time.split(':').map(Number);
  return plate(`<g transform="translate(140 69)">
    <circle r="66" fill="#ebddba" stroke="#79553e" stroke-width="5"/>
    <circle r="58" fill="none" stroke="#8c664f" stroke-width=".9"/>
    ${rows(Array.from({length:60}),(_,i)=>`<path transform="rotate(${i*6})" d="M0 -58v${i%5===0?7:3}" stroke="#684630" stroke-width="${i%5===0?2:1}"/>`)}
    <path transform="rotate(${h*30+m*.5})" d="M0 9V-34" stroke-width="6" stroke="#402f25"/>
    <path transform="rotate(${m*6})" d="M0 8V-46" stroke-width="3" stroke="#7e3823"/>
    <circle r="4" fill="#3d251a"/>
    ${line(0,30,time,'#402f25',16)}
   </g>`);
 }
 function shirt({button,stitch}){
  const square=button==='方鈕';
  return plate(`
   <rect width="280" height="138" fill="#c3c4c1"/>
   ${rows([70,210],(x,i)=>`<g transform="translate(${x} 52) rotate(${i?6:-6})">
    <path d="M-43 -70H43V-12H-43Z" fill="#dddde6" stroke="#63657b" stroke-width="2"/>
    <path d="M-54 -18H54V24L45 33H-45L-54 24Z" fill="#fffaf3" stroke="#63657b" stroke-width="2"/>
    <path d="M-48 -13H48V21L41 28H-41L-48 21Z" fill="none" stroke="#9497a5" stroke-dasharray="2,2"/>
    ${i?`<rect x="-13" y="-6" rx="${square?1:13}" width="26" height="26" fill="#b89b76" stroke="#4c4148" stroke-width="1.5"/>
      <path d="M-6 1l11 11 M5 1L-6 12" stroke="#f6eee2" stroke-width="2"/>`:
     `<path d="${stitch==='月牙'?'M-26 -3Q0 46 26 -3Q0 28 -26 -3Z':'M-26 7H26'}" fill="none" stroke="#465b88" stroke-width="3" stroke-dasharray="4 1"/>`}
   </g>`)}
   ${line(70,119,'左袖 · '+stitch,'#25323f',18)}${line(210,119,'右袖 · '+button,'#25323f',18)}`);
 }
 function sites(f){
  const pos={東:[216,98],西:[64,98],北:[140,22]};
  return plate(`
   <circle cx="140" cy="98" r="29" fill="#384956" stroke="#ffe3b5" stroke-width="2"/>
   ${line(140,104,'中央','#ffe3b5')}
   ${rows(f.sites,d=>{
     const [x,y]=pos[d];
     return `<path d="M${x} ${y}L${x===140?140:x<140?111:169} ${x===140?69:98}" stroke="#e5d9ba" stroke-dasharray="4 5" stroke-width="2" stroke-dashoffset="4"/>
        <rect x="${x-30}" y="${y-15}" width="60" height="30" rx="3" fill="#e5d9ba"/>
        ${line(x,y+5,d+'架','#162531')}`;
   })}`);
 }
 function shelf(f){
  return plate(`<rect width="280" height="138" fill="#28434a"/>
    <path d="M0 43H280M0 95H280" stroke="#8a9e9d" stroke-width="11"/>
    <path d="M0 95L25 123H255L280 95" stroke="#677f86" stroke-width="4" fill="none"/>
    <path d="M98 66H73Q58 66 58 76Q58 84 71 84" stroke="#faf4d1" stroke-width="7" fill="none"/>
    <path d="M203 67H235" stroke="#e9e6cf" stroke-width="4"/>
    <path d="M85 56Q100 51 135 54L224 67L128 81Q92 83 85 77Z" fill="#e24d47" stroke="#7a2528" stroke-width="1.6"/>
    <path d="M122 57V79M89 76L202 68" stroke="#85272e" stroke-width="2"/>
    ${line(20,24,'REC','#ff9487',15,'start')}${line(261,24,f.cam,'#e8e2d0',16,'end')}`);
 }

 function closeup(id,k,a,c) {
  const f=c.facts||{},name=i=>c.people[i].name;
  if(c.visual?.props)return fieldPlate(id,k,c);
  if(a.picture?.boats)return coast(a.picture);
  if(!c.facts)return '';
  switch(id+'/'+k){
   case 'buns/till':return chip(f.ticket+' 號單')+' '+chip(f.quantity+' × $'+f.price+' = $'+f.price*f.quantity);
   case 'buns/bag':return chip(f.ticket+' 號單')+' '+chip('應裝 '+(f.quantity-f.reserved)+' ／ 實裝 '+(f.quantity-f.reserved));
   case 'buns/book':return chip(f.times[1])+' '+chip(f.customer+' · 寄存 '+f.reserved);
   case 'bloom/phone':return table(['時間','通話摘要'],[[f.hold,'老師嗰束 · 暫停'],[f.send,f.pink+' · 照送']]);
   case 'court/bell':return chip('簽到限時 '+f.times[2])+' '+chip('簽齊後只限本人退枱');
   case 'court/phone':return chip(f.cancelled+'會籍 · '+f.times[2])+' '+chip('人面認證 ✓ 手動退枱');
   case 'kite/reel':return table(['箭頭指向','風吹向'],[[f.wind,f.towards]]);
   case 'kite/radio':return table(f.sites.map(v=>v+'架'),[f.names]);
   case 'kite/laptop':return table(f.times.slice(1),[['箭咀指'+f.wind,'過圓心','落地']]);
   case 'bus/clock':return dial(f.clock);
   case 'bus/cam':return shelf(f);
   case 'bus/phone':return chip('A')+' '+chip(f.phone);
   case 'bloom/bouquet':return `<div class="fac-flowers"><span>${esc(f.yellow)}</span><span>${esc(f.pink)}</span></div>`;
   case 'bloom/card':return chip(f.teacher+' 收');
   case 'photo/screen':return '<div class="fac-reflected">'+coast(c.items.photo.picture)+'</div>';
   case 'laundry/shirt':return shirt(f.returned);
   case 'kite/map':return sites(f);
   case 'quick/policy':
    return `<div class="fac-store"><i class="fac-disc"></i>${esc(c.location)}</div>`;
   case 'quick/receipt':
    return `<div class="fac-store">${esc(c.location)}<span class="fac-signed">${esc(f.recipient)}</span></div>`;
   case 'tape/ticket':
    return `<div class="fac-store">${esc(c.location)}${chip(f.code)}</div>`;
   case 'tape/keys':
    return `<small>腕匙印記對照 · 樣本無晶片</small><div class="fac-stamps">${rows(f.stamps,(stamp,i)=>`<div>${esc(name(i))}<span>${esc(({方:'■',星:'★',半月:'◖'})[stamp]||stamp)}</span></div>`)}</div>`;
   case 'school/splice':return clockClips(f);
   case 'school/score':return table(['組別分項','草稿'],[[f.points.join('＋'),f.draft]]);
   case 'school/video':return chip(f.camera)+' '+chip(f.played);
   case 'tea/cam':return teaCamera(f);
   case 'tea/phone':
    return plate(`<rect width="280" height="138" fill="#1e3743"/>
     ${rows(f.wrists,(side,i)=>`<g transform="translate(${50+90*i} 0)">
       <path d="M-23 12v55M23 12v55" stroke="#e3b796" stroke-width="17"/>
       <rect x="${side==='右'?-33:13}" y="30" width="20" height="13" fill="${f.band}" stroke="#bddfff"/>
       ${line(0,88,name(i)+' · '+side,'#fff',14)}</g>`)}
     ${line(140,120,f.photo+' 正面示意 · 按本人左右','#f7cb82')}`)+chip(f.open+' 東叔拆「'+f.cash+'」');
   case 'tea/jar':
    return `<div class="fac-redpackets">${rows([f.cash,f.gift],label=>`<span>${esc(label)}</span>`)}</div>`;
   case 'cinema/photo':return plate(`<rect width="280" height="138" fill="#a63733"/>
    <path d="M5 133V8H161L228 75V133Z" fill="#fff1ca"/>
    <path d="M161 8L228 75" stroke="#714536" stroke-width="2"/>
    <g transform="translate(228 37)" fill="none" stroke="#ffdd78" stroke-width="3">
    ${rows([0,60,120],a=>`<ellipse rx="10" ry="28" transform="rotate(${a})"/>`)}
    <circle r="6" fill="#ffdd78"/></g><path d="M228 75V8H161" stroke="#fff" stroke-dasharray="4 4" fill="none"/>
    ${line(91,85,'右上角放大示意','#502b21',17)}${line(91,111,'虛線為畫幅邊界','#704636',14)}`);
   case 'cinema/edge':return ticketEdge(f);
   case 'cinema/pay':return chip('$'+f.sum)+' '+chip(f.transaction);
   case 'estate/plan':return estatePlan(f);
   case 'estate/cam':return chip(f.enter+' · 入口位置示意')+table(c.people.map(p=>p.name),[f.paths.map(p=>p[1])]);
   case 'estate/mail':return `<strong class="fac-mail">${esc(f.box)}</strong>`;
   case 'estate/shutter':return chip(f.gate)+' '+chip(f.sealed);
   case 'light/rabbit':return table(['珠數','大榜'],[[f.bulbs+' 粒',f.total+' 克']]);
   case 'light/badge':
   case 'light/phone':
    return table(c.people.map(p=>p.name),[k==='badge'?f.issued:f.worn]);
   case 'light/box':
   case 'light/cord':return chip(f.bag);
   case 'light/plan':return plate(`<rect width="280" height="138" fill="#153242"/>
    ${rows([70,210],(x,i)=>`<path d="M${x-48} 18h96" stroke="#d7dbca" stroke-width="8"/>
    <path d="M${x} 22${i?'v45':'q-33 10 0 23'}" stroke="#ed7757" fill="none" stroke-width="4"/>
    <rect x="${x-17}" y="${i?67:45}" width="34" height="28" rx="6" fill="#daa25c"/>
    <path d="M${x-58} 77h${i?28:100}" stroke="#8bbfc5" stroke-width="7"/>
    ${line(x,122,i?'托板縮入':'托板托實')}`)}`)+chip(f.mode+' 模式')+' '+chip(f.delay+' 秒');
   case 'ferry/gate':return plate(`<rect width="280" height="138" fill="#18313a"/>
    ${rows(f.eyes,([side],i)=>`<g transform="translate(${i?8:160} 7)">
      <rect width="112" height="84" fill="#265061"/>
      ${line(56,24,side+' · 1 人')}${line(56,54,'手柄','#f9d78e')}
      <path d="M0 84h34m44 0h34" stroke="#e3cfaa" stroke-width="6"/>
      ${line(56,110,i?'西閘':'東閘外按掣','#f8d893',14)}</g>`)}
    <path d="M140 5v95" stroke="#a9bdc8" stroke-width="5" stroke-dasharray="5 3"/>`)+chip(f.entry+' · 兩廊不通');
   case 'school/play':return table(['輸出','啟動碼','長度'],[[f.played,f.mode,f.duration+' 秒']]);
   case 'school/voice':return table(['原聲段落','節錄'],[[f.cuts[0],'係我改咗張'],[f.cuts[1],'比賽分紙']]);
   case 'light/spot':return table(['綵排片段開始','熄燈'],[[a.body.slice(0,8),f.blackout]]);
   case 'ferry/panel':return ferryPanel(f);
   case 'ferry/sail':return `<div class="fac-beacon" style="--lamp:${esc(f.sail)}"></div>`;
   default:return '';
  }
 }
 function transcript(id,k,a,c,style) {
   const f=c.facts;
   if(f)switch(id+'/'+k){
    case 'bus/board':return table(['人員','上車','落車'],f.visits);
    case 'light/laptop':return table(['證號','入閘','出閘'],f.visits);
    case 'laundry/book':return table(['姓名','左袖','右袖'],f.orders.map(o=>[o.name,o.stitch+'紋',o.button]));
    case 'court/bat':return table(c.people.map(p=>p.name),[f.cards]);
   }
   if(id==='quick'&&k==='albums'&&c.facts?.albums){
    return rows(c.facts.albums,([title,num])=>`<div class="fac-album"><i class="fac-disc"></i>《${esc(title)}》${chip(num)}</div>`);
   }
   if(id==='tape'&&k==='notes')return rows(a.body.split('\n'),t=>`<div class="fac-note">${esc(t)}</div>`);
   return textBody(style,a.body);
 }
 return function exhibit(key,k,artOnly=false) {
  const c=cases[key],id=c?.template||key;
  if(id==='tape'&&Object.hasOwn(slips,k)){
    if(artOnly)return '';
    return `<div class="fac fac-slip"><div class="fac-note"><strong>${esc(k.slice(1))} 號櫃</strong><div class="fac-copy">${esc(slips[k])}</div></div></div>`;
  }
  const a=c?.items[k];
  if(!a)return '';
  const style=category(a);
  let art=closeup(id,k,a,c);
  if(!artOnly&&id==='bus'&&k==='cam'){
    const empty=plate(`<rect width="280" height="138" fill="#28434a"/>
      <path d="M0 43H280M0 95H280" stroke="#8a9e9d" stroke-width="11"/>
      <path d="M0 95L25 123H255L280 95" stroke="#677f86" stroke-width="4" fill="none"/>
      ${line(20,24,'REC','#ff9487',15,'start')}${line(261,24,c.facts.arrived,'#e8e2d0',16,'end')}`);
    art=empty+art;
  }
  if(artOnly)return art;
  const modifier=id==='tea'&&k==='cam'?' fac-cctv':id==='tape'&&k==='notes'?' fac-slips':'';
  const notch=id==='tape'&&k==='ticket'&&c.facts?.stamps[2]==='半月'?' fac-notch':'';
  // The underlying source may be film or a photograph. Label the actual rendition.
  const source=['photo','video','cctv'].includes(style)||/校時相|俯拍|直播原片|交接片段|連續片段|交收相簿/.test(a.title);
  const format=style==='audio'?'文字抄錄':source?(art?'示意圖':'文字紀錄'):'';
  if(art.includes('<svg'))art='<div class="art-window">'+art+'</div>';
  return `<div class="fac fac-${style}${modifier}${notch}">
    <div class="fac-meta">${glyph(style)}<span>${esc(a.kind)}${format?' · '+format:''}</span></div>
    ${art?`<div class="fac-art" aria-hidden="true">${art}</div>`:''}
    <div class="fac-copy">${transcript(id,k,a,c,style)}</div>
  </div>`;
 };
})();
