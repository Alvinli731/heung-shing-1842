'use strict';
// A single coordinate system per half-sheet, including in the clipped journal
// and storyboard views. Printed numbers and names come from the case script.
function sceneOverlay(id, placeIndex) {
  const c=cases[id], f=c?.facts;
  if(c?.visual?.props)return insertArt(id,placeIndex);
  if (!f) return '';
  const ink='#552b20', paper='#f6d099';
  const txt=(x,y,value,size=9,colour=ink,anchor='middle')=>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${colour}" text-anchor="${anchor}">${String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
  const mark=(x,y,value,w,h,angle=0,background=paper,colour=ink)=>
    `<g transform="translate(${x} ${y}) rotate(${angle})">
       <rect x="${-w/2}" y="${-h/2+1}" width="${w}" height="${h}" fill="#280e08" opacity=".55"/>
       <rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="1" stroke="#361814" stroke-width=".7" fill="${background}"/>
       ${txt(0,h*.2,value,h*.56,colour)}
    </g>`;
  const plate=content=>`<svg class="scene-ink" aria-hidden="true" focusable="false" viewBox="0 0 610 305" preserveAspectRatio="none">${content}</svg>`;
  // Stamp the same inline vector as the evidence file onto a physical surface.
  const inset=(k,matrix)=>{
    const picture=exhibit(id,k,true);
    if(!picture.startsWith('<svg'))return '';
    return `<g transform="matrix(${matrix})">${picture.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`;
  };
  switch (`${c.template||id}/${placeIndex}`) {
    case 'quick/0':
      return plate(`
        <g transform="matrix(.95 0 .14 .97 98 147)">
          ${txt(0,-29,c.location,13)}${txt(0,-1,c.items.policy.title,13)}
          ${txt(0,33,'請核對編號',11)}
        </g>
        <g transform="matrix(1 .07 -.63 1 233 243)">
          ${txt(0,-9,c.items.receipt.title,7)}${txt(0,3,f.signed,12)}
          ${txt(0,15,f.recipient,8)}
        </g>
        <g transform="matrix(1 .1 -.29 .93 405 230)">
          <rect x="-42" y="-31" width="84" height="62" fill="#f6e3b9" stroke="#553421" stroke-width=".7"/>
          ${txt(0,-18,'陳列樣本 · 目錄',9)}
          ${f.albums.map(([title,no],i)=>txt(0,1+i*17,`《${title}》 ${no}`,11)).join('')}
        </g>`);
    case 'buns/0':
      return plate(`
        ${mark(107,129,'$ '+f.price*f.quantity,70,15,-2,'#44382b','#ffc270')}
        ${mark(262,182,f.ticket+' 號',38,25,12,'#f6e2c6')}
        <g transform="matrix(1 -.1 -.2 .95 431 234)">
          ${txt(0,-13,c.items.book.title,9)}
          ${txt(0,3,`${f.ticket} 號`,8)}${txt(0,15,f.times[1],9)}
        </g>`);
    case 'bus/0':
      return plate(`
        ${inset('clock','.82 0 -.05 1.18 -33 66')}
        ${mark(75,235,'校時相 A',66,17,-3,'#f5e0ba')}
        <g transform="matrix(.91 0 -.22 .75 245 260)">
          ${txt(0,-15,'交更記錄',10)}
          ${f.visits.map(([who,from,to],i)=>txt(0,i*13,`${who}　${from} – ${to}`,9)).join('')}
        </g>
        ${inset('cam','.38 .009 .005 .535 347 165')}`);
    case 'bloom/0':
      return plate(`
        ${mark(149,159,c.items.bouquet.title,63,21,-24)}
        ${mark(316,215,f.teacher+' 收',82,17,0,'#f0c2a8')}
        ${txt(315,262,f.elder+'、'+f.younger+' 敬上',11,'#933e28')}`);
    case 'photo/0':
      return plate(`
        <g transform="matrix(.97 -.04 -.2 .97 313 213)">
          ${txt(0,0,'作品登記',12)}
          ${f.entries.map((e,i)=>txt(0,13+i*12,e.name,8)).join('')}
        </g>
        ${inset('photo','-.36 .014 -.04 .497 592 130')}
        ${mark(543,133,'反向預覽',74,11,-1,'#182e4b','#f0ecd9')}`);
    case 'laundry/0':
      return plate(`
        <g transform="matrix(1 -.08 -.04 .97 419 196)">
          ${txt(0,0,'改衣紀錄',10)}
          ${f.orders.map((o,i)=>txt(0,12+i*13,o.name,9)).join('')}
        </g>`);
    case 'court/0':
      return plate(`
        <g transform="matrix(.98 0 -.06 1 246 175)">
          ${txt(0,0,'第'+f.number+'號枱',11)}
          ${txt(0,23,'簽到  '+f.times[0],10)}
        </g>`);
    case 'kite/0':
      return plate(`
        <g transform="matrix(.58 0 -.16 .58 153 179)">
          <rect width="280" height="138" rx="4" fill="#3a4246"/>
          ${inset('map','1 0 0 1 0 0')}
        </g>
        ${mark(499,162,'風向記錄',99,21,0,'#132135','#b1c8e0')}`);
    case 'tea/0':
      return plate(`
        ${mark(132,199,f.label,84,28,-1,'#f4e2bf','#393c3b')}
        <path d="M468 30L566 23V96L468 100Z" fill="#264043"/>
        ${inset('cam','.34 -.02 .005 .48 468 31')}`);
    case 'tea/1':
      return plate(`${mark(500,269,'相簿',38,14,-12,'#152636','#f8e6d7')}`);
    case 'cinema/0':
      return plate(`
        ${mark(76,177,c.items.auction.title,98,20,-5)}
        <g transform="matrix(.93 -.18 .15 .74 107 239)">
         <rect x="-10" y="-25" width="40" height="53" fill="#82332a"/>
         <path d="M-7 -23H12V-12H24V22H-7Z" fill="#391d19"/>
         <path stroke="#dfad56" stroke-width="1.4" fill="none" d="M24 -16c-8 -4 -8 4 0 0c8 -4 8 4 0 0c-4 -7 4 -7 0 0c-4 7 4 7 0 0Z"/>
         <circle cx="4" cy="-8" r="8" fill="#da9e5c"/>
         <circle cx="10" cy="5" r="6" fill="#e0a272"/>
         <path d="M-1 21Q7 1 19 21Z" fill="#b1694d"/>
        </g>
        <g transform="translate(530 121) rotate(11)">
          <path d="M-36 -43H37V42L14 39L-36 42Z" fill="#ffd29a" stroke="#751f13"/>
          <circle cy="-35" r="2.6" fill="#872510"/>
          ${txt(0,-19,'銀灣印務',10)}${txt(0,4,'紀念版',9)}
          ${txt(0,15,'印刷單',9)}
        </g>
        ${mark(515,246,'票尾',38,14,-16)}
        ${mark(551,260,'票尾',45,15,3)}
        ${mark(493,274,'№ '+f.ticket,61,26,5,'#e8b880')}`);
    case 'cinema/1':
      return plate(`
        <g transform="matrix(1 0 .25 1 57 94)">
          ${txt(0,-8,'轉數快',9)}
          ${txt(0,4,f.transaction,10)}${txt(0,17,'$ '+f.sum,11)}
        </g>
        ${mark(277,220,'補畫簿  '+f.repair,86,16,-7)}
        ${mark(525,57,'大堂錄影',94,22,-2,'#162831','#dbe6db')}`);
    case 'estate/0':
      return plate(`
        <g transform="matrix(.99 -.02 0 1 66 179)">
          <path d="M-14 -20H15V16H-15Z" fill="#1d302a" stroke="#905b32" stroke-width=".7"/>
          <path d="M-13 -8H14M-8 -15H10" stroke="#140d08" stroke-width="2"/>
          <rect x="-13" y="-5" width="25" height="16" fill="#645949" stroke="#0d0e09"/>
          ${txt(0,6,f.box,9,'#ffebb2')}
        </g>
        ${mark(337,108,f.gate,53,26,0,'#dac99b')}
        ${mark(324,241,f.sealed,47,13,-88,'#fcd7a8','#962521')}
        <path d="M452 72L602 26V202L452 196Z" stroke="#664531" stroke-width="1.4" fill="#d5ac7a"/>
        ${txt(529,88,c.items.plan.title,13)}
        <path d="M457 104L598 96V194L457 191Z" fill="#172b30"/>
        ${inset('plan','.49 0 0 .59 459 108')}`);
    case 'estate/1':
      return plate(`
        ${mark(144,119,'翻查全景片',85,20,-2,'#112328','#dbf7f0')}
        <g transform="matrix(1 0 -.1 .88 340 227)">
          ${txt(0,0,'巡查表',12)}
          ${txt(0,17,f.fake+'   '+f.gate+' 已升起',10)}
        </g>`);
    case 'light/0':
      return plate(`
        ${mark(100,236,'兔燈點票',65,21,0)}
        <path d="M277 195L282 171Q350 159 411 171L415 196Q349 211 277 195Z" fill="#9bc4e3" fill-opacity=".16" stroke="#d4e5da" stroke-width=".82"/>
        <path d="M285 175L307 172L302 190L282 193Z M378 173L400 176L390 193L369 193Z" fill="#f8ffff" opacity=".16"/>
        ${mark(397,193,'封',17,18,-9,'#fcdfb4','#8b2b29')}
        ${mark(534,134,'播放紀錄',71,23,8,'#ead4ab')}`);
    case 'light/1':
      return plate(`
        ${mark(84,165,f.mode+' 模式',53,14,-1,'#1c2c4e','#e7e5ee')}
        <g transform="matrix(1 .02 -.04 .98 305 134)">
          <rect width="133" height="71" fill="#172337"/>
          ${txt(63,12,'門禁系統',10,'#99c2df')}
          ${f.visits.map(([who,from,to],i)=>txt(65,28+i*14,`${who}   ${from} – ${to}`,9,'#d8edff')).join('')}
        </g>
        ${mark(548,183,'樣辦',48,21,0,'#ffdda3','#a33220')}`);
    case 'light/2':
      return plate(`
        ${mark(95,141,'工具領還',65,18,-12)}
        <g transform="translate(160 246) rotate(24)">
          <path d="M-17 -19Q2 -33 28 -19L37 24Q29 39 -20 33Z" fill="#93643d" stroke="#35180d" stroke-width="2"/>
          <path d="M-19 -31Q8 -23 29 -34L20 -15H-13Z" fill="#b18355" stroke="#451f15" stroke-width="2"/>
          <path d="M-19 -18Q9 -9 24 -18L40 -20" fill="none" stroke="#9f2819" stroke-width="6"/>
          ${mark(6,8,f.bag,35,18)}
        </g>
        ${mark(348,228,'施工圖見背頁',78,17,-9)}`);
    case 'ferry/0':
      return plate(`
        ${[[303,92],[326,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="${f.alarm}" fill-opacity=".6" stroke="#1b1e32" stroke-width="1.4"/>`).join('')}
        <g stroke="#806d53" stroke-width=".9" fill="#8095ad" fill-opacity=".14">
         <path d="M240 303L303 188V137L240 131Z"/>
         ${Array.from({length:13},(_,i)=>`<path d="M${240+i*5} ${303-i*9.1}V${131+i*.47}"/>`).join('')}
         ${Array.from({length:9},(_,i)=>`<path d="M240 ${224-i*11}L303 ${166-i*3.5}"/>`).join('')}
        </g>
        <rect x="549" y="86" width="48" height="137" fill="#d6f0ff" fill-opacity=".1" stroke="#bea78a"/>
        ${mark(573,152,'揭蓋',35,15,0,'#f2ceb3','#9a2818')}`);
    case 'ferry/1':
      return plate(`
        ${mark(65,95,'東閘',30,18,-11)}
        ${mark(99,243,'閘機記錄',48,15,-4)}
        ${mark(286,216,'航海日誌',68,17,4)}`);
    case 'tape/0':
      return plate(Object.values(slips).map((line,i)=>{
        // Keep the original metal door numbers and brass pins visible.
        const x=[165,326,489][i];
        const chars=line.replace(/[ 。]/g,'').match(/\d+|\D/g);
        return `<g transform="translate(${x} 113)">
          <path d="M-12 0H12V65H-12Z" fill="${['#f4ba7c','#e2b17d','#c59971'][i]}"/>
          ${chars.map((ch,j)=>txt(0,8+j*7.6,ch,7.5,'#583322')).join('')}
        </g>`;
      }).join(''));
    case 'tape/1':
      return plate(`
        <g transform="translate(121 150) rotate(-6)">
          <path d="M-78 -48H80V63H-78Z" fill="#efc083"/>
          <path d="M-74 -44H76V59H-74Z" fill="none" stroke="#b16a40"/>
          ${txt(0,-20,'愛惜唱片，輕拿輕放',12)}
          ${txt(0,1,'試音室內請保持安靜',12)}
          <path d="M-52 14H52" stroke="#97512a"/>
          ${txt(0,35,'寄存遊戲規則',13,'#86351b')}
          ${txt(0,50,'請看背頁',10,'#86351b')}
        </g>
        <g transform="translate(284 198) rotate(-5)">
          ${txt(0,-4,f.code,13,'#772417')}
          ${txt(0,7,f.deposit,9,'#772417')}
        </g>
        ${[[416,217,14],[489,226,11],[570,232,13]].map(([x,y,a],i)=>
          `<g transform="translate(${x} ${y}) rotate(${a})">
             <circle r="12" fill="#ecc07e" stroke="#613417" stroke-width="1.3"/>
             <circle r="9.8" fill="none" stroke="#b5722d"/>
             ${txt(0,3,f.stamps[i],i===2?8:11)}
           </g>`).join('')}
        ${mark(489,280,'對照樣本',57,14,4)}`);
    case 'school/0':
      return plate(`
        <g transform="translate(47 165) rotate(-5)">
          <rect x="-3" y="-7" width="78" height="12" rx="2" fill="#0e1625" opacity=".8"/>
          ${txt(1,1,`${f.camera}  ${f.played}`,8,'#f6f0dc','start')}
          <path d="M2 8H13V26H2Z" fill="#211b1c" stroke="#936751" stroke-width=".6"/>
          <circle cx="7.5" cy="19" r="4" stroke="#89685e" fill="#1a1718"/>
          <circle cx="7.5" cy="11" r="1.5" fill="#785f55"/>
        </g>
        <g transform="translate(139.8 185)" stroke="#362226" stroke-width=".58">
          <path d="M-3 10L-6 29L-2 30L-1 36H2L3 30H6L3 10Z" fill="#b66d48" stroke="none"/>
          <path d="M-3 8L-5 36H-1L0 20L2 36H5L4 10Z" fill="#382936"/>
          <path d="M-3 9L-6 12L-5 17L-3 16V20H5V16L6 17L7 12L3 9Z" fill="#dfbd9e"/>
          <path d="M-1 10L1 15L2 10M-4 36H-6L-5 37H-1L-2 36M2 36L0 37H5V36Z" fill="#281c23"/>
          <path d="M-3 3Q-5 6 -2 8L1 10L3 6V3Z" fill="#c18063"/>
          <path d="M-4 5Q-5 -1 2 1Q6 2 3 9L1 8V5L-1 4Z" fill="#291d20"/>
          <circle cx="-2.5" cy="6" r="1.1" fill="#fed9a6"/>
        </g>
        <path d="M234 158L410 143L471 249L257 263Z" fill="#efc47e"/>
        <g transform="matrix(1 -.073 .33 .93 241 161)">
          <path d="M0 0H166L190 103H-7Z" fill="#f5cd82" stroke="#936643" stroke-width=".9"/>
          <path d="M0 22H171M-2 56H179M-4 80H184M58 22V80M114 22V56M0 40H175" stroke="#a07247" fill="none" stroke-width=".8"/>
          ${txt(10,15,'成績覆核單',12,'#604025','start')}${txt(157,15,f.form,12,'#684222','end')}
          ${f.points.map((p,i)=>`${txt(29+i*57,35,'評判 '+(i+1),9)}${txt(29+i*57,53,p,13,'#3b3540')}`).join('')}
          ${txt(25,72,'草稿',11)}${txt(120,73,f.draft+' 分',14,'#a33223')}
          ${txt(87,96,`${f.decision}　照常頒獎`,11)}
        </g>`);
    case 'school/1':
      return plate(`
        ${mark(73,151,'交匙記錄',65,15,-8)}
        <g transform="matrix(1 -.08 .21 1 406 182)">
          ${txt(4,-2,f.played,7.2,'#513a33')}${txt(8,40,f.mode,11)}
        </g>
        <g transform="translate(468 320) rotate(2) translate(0 -307)">
          <rect width="138" height="19" fill="#1c293d"/>
          ${txt(6,13,f.file,9,'#d7e1ee','start')}${txt(118,13,f.saved,9,'#bfc7ec','end')}
        </g>`);
    default:return '';
  }
}
