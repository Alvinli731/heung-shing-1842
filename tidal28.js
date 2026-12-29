'use strict';

// The running totals are raw touches. A length is a crossing, not a touch.
{
 const f={lanes:['星','月','日'],times:['09:00','09:05','09:08'],start:'左',
  swimmers:['阿駿','珮珮','譚伯'],touches:['右左左右','左右左右','右左右左']};
 const [young,coach,senior]=f.swimmers,[roll,gun,end]=f.times;
 cases.pool={
  facts:f,title:'四下水聲',location:'望潮泳池',room:'泳會會址',
  visual:{zone:'north',region:'新界',district:'大埔',geo:[114.172,22.453],stars:2,duration:'10–12',
   props:{rule:'膠牌',score:'計數屏',start:'出發相',roster:'分線夾板'},
   castNotes:['阿駿，二十多歲男泳手，黑髮藍色運動衣','珮珮，三十五歲女教練，黑馬尾紅色運動衣','譚伯，五十五歲男街坊，平頭灰色有領運動衫'],
   backdrops:['大埔露天泳池旁計時枱，背後見池水同遠山。','白色遮陽篷下嘅裁判枱，後面見池邊。'],
   pair:['我游水嗰陣成日數錯。今次有部機幫手，仲要搵我哋？','我同裁判企喺看台呢邊。所有左右都跟呢個方向。'],
   frames:['rule','start','score','roster'],win:['游足四程嗰個，係你！','由起點數多次，得你達標！'],fail:'第一棒懸空'},
  hook:'街坊泳賽，游足四程就可以領游。三條線個榜都係「4」，裁判偏偏淨係攞咗一頂金泳帽出嚟。',
  intro:'大埔望潮泳會揀人帶小朋友游慈善泳。今朝試水，三分鐘內游足四程就達標。教練都落埋水，三個人上岸圍住塊板，冇人肯先戴頂金帽。',
  question:'邊個限時內真係游足四程，可以帶隊？',
  people:[
   {name:young,role:'泳隊舊生',lines:['就算連拍兩下同一邊，部機都只會計一下㗎。'],miss:'你問我部機點計，唔係問我游邊條線吖嘛？'},
   {name:coach,role:'小童班教練',lines:['一開波，我副泳鏡就甩咗。我仲聽到班細路嗌我個名。'],miss:'手忙腳亂還手忙腳亂，落咗幾次板就有得查嘅。'},
   {name:senior,role:'夜班司機',lines:['我同太太講好，兩個都學識游水就一齊報名。佢等咗我兩年喇。'],miss:'淨係聽我講學咗幾耐，都唔知我游咗幾多程啦。'}
  ],
  places:[
   {name:'池畔計時區',scene:'計數屏停咗喺完場嗰一刻。膠牌有兩個例子。',items:['rule','score']},
   {name:'裁判席',scene:'出發相同分線表擺埋一齊，全部跟看台方向。',items:['start','roster']}
  ],
  items:{
   rule:{title:'試水規則牌',kind:'望潮泳會 · 今日適用',style:'memo',
    body:'由一邊游到對面、掂到板先算一程。拍返原邊唔算。\n部機每拍一下就加一，連拍同一邊都照加。'},
   score:{title:'逐拍計數屏',kind:end+' · 封榜，由左至右讀',style:'log',
    body:f.lanes.map((v,i)=>v+'線　'+f.touches[i].split('').join('　')).join('\n'),
    extra:'每格係嗰次加數時掂到嘅牆，左右跟看台。兩端全幅都係感應板，試水期間每次觸板都有記錄，冇漏、冇誤報。'},
   start:{title:'開賽一刻',kind:gun+' · 看台拍攝',style:'photo',
    body:'三線全部由'+f.start+'牆出發。發令一刻部機歸零，離牆後先開始計。'},
   roster:{title:'分線紀錄',kind:roll+' · 裁判點名',style:'report',
    body:f.lanes.map((v,i)=>v+'線　'+f.swimmers[i]).join('　｜　'),
    extra:'每線一人，一直游自己嗰條線。冇人中途落水，亦冇人上岸行去另一邊。'}
  },
  challenges:[{id:'double',line:'0:0',pair:['rule'],alternatives:[['score']],verify:['rule','score'],
   guide:'拍返同一邊，部機會點記？可以查規則，亦可以搵一次反例。',
   gap:'知道泳手由邊度起步，未證明連拍同一邊會加幾次。',
   near:{start:'起步前嘅歸零，解釋唔到起步之後連拍兩下點計。',roster:'分線只認到人。佢講嗰句係關部機點加數。'},
   why:'如果連拍同一邊只計一下，計數屏可唔可以連住兩格都係「左」？',
   responses:[[0,'我轉身嗰陣滑咗一滑，唔敢肯定有冇拍多咗下。阿爸特登請假嚟睇我帶隊，我想佢開心吓啫。'],
              [1,'我顧住執副泳鏡，第一下拍咗邊邊都唔記得。嗰刻有冇影低呀？']]}],
  required:['double'],need:'先查清楚連拍同一邊，個數會唔會郁。',
  events:['裁判點名分線','發令，計數歸零','星線第二次拍左牆','計數屏封榜'],
  orderHint:'點完名先發令。留意星線兩下左牆夾喺邊兩拍中間。',
  culprit:2,wrong:['星線中間嗰兩拍，泳手由邊幅牆去到邊幅牆？','月線第一拍之前，佢由邊度出發？',''],
  proof:['score','roster'],proofPrompt:'對準起步方向後，邊兩份紀錄可以由逐拍牆位追到達標嗰個人？',
  gaps:{score:'要逐拍對牆位，先知邊條線真係游足。',roster:'算到水線，仲欠裁判核實過嘅泳手姓名。'},
  bonds:['泳隊舊生同教練','泳班街坊','朝早一齊練水'],timeline:['賽前畀爸爸留位','開賽時甩泳鏡','試水後準備返夜班'],
  suspectHints:['部機個數係拍牆次數，定係游過幾次對面？','喺每行開頭加返出發嗰幅牆，再逐格睇有冇轉邊。'],
  reveal:[
   ['機器冇計錯','部機數嘅係拍牆。由左游到右，拍一下就有一程。留喺右邊再拍，部機加一，泳手冇多游一程。'],
   ['第一拍之前','開賽相見到三個人都喺左牆。珮珮唔記得第一下拍邊邊，但月線記低咗係左邊。之後轉三次邊，得三程。'],
   ['多拍嗰一下','星線由左出發，去右、返左、再拍左、去右，亦都係三程。日線就由左去右，返左，再去右，再返左，啱啱四程。'],
   ['夜更之後','日線得譚伯一個，頂金帽係佢嘅。「可唔可以畀我打個電話先？我太太今朝收工，佢話想嚟睇我游最後一程。」']
  ],
  epilogue:'譚伯撥通電話，看台傳嚟鈴聲。佢太太除低副太陽眼鏡，朝住池邊揮手。「你第一程我已經喺度喇！」'
 };
}

// Each clockwise sequence starts at 12 o'clock. The photographs show the two
// window contents, never their spacing. No shape ever substitutes for a colour.
{
 const f={times:['08:30','09:00','09:10','09:11'],staff:['蘇姨','兆棠','阿沅'],
  codes:['甲','乙','丙'],orders:['星船魚心魚星','星船心魚魚星','星心船魚星魚'],
  lid:'A',samples:['星船','船魚']};
 const [a,b,c]=f.staff,[made,sold,p1,p2]=f.times;
 cases.bakery={
  facts:f,title:'盒蓋下面嘅海',location:'小灣餅房',room:'閣樓茶座',
  visual:{zone:'isles',region:'離島',district:'南丫島',geo:[114.111,22.225],stars:2.5,duration:'12–15',
   props:{sample:'圓餅罐',design:'封盒相',sale:'出貨小票',first:'手機',second:'平板'},
   castNotes:['蘇姨，六十歲女師傅，白髮髻米色上衣','兆棠，三十多歲男師傅，白色麵包師服','阿沅，二十多歲女店員，短黑髮青綠圍裙'],
   backdrops:['榕樹灣窗邊餅房工作枱，麵粉、餅模，圓餅罐同三張相。','海邊小餅舖收銀木櫃，窗外見彩色小艇。小票、手機同平板放喺櫃面。'],
   pair:['我已經拎定紙筆。圍住個圈畫，唔好喺最尾嗰格停。','我同個客核對過，兩張都係同一盒。只係轉過個蓋。'],
   frames:['sample','second','design','sale'],win:['呢片海，係你親手砌嘅！','跟住隻船轉，終於搵到你！'],fail:'婚宴訂單擱置'},
  hook:'一對新人喺榕樹灣買咗三盒曲奇。返到船上，佢哋話婚宴想訂多一百盒，指定要其中一個人親手砌。',
  intro:'小灣餅房三個人，一人砌一盒六格曲奇。新人送晒禮先諗起落大單。心頭好嗰盒，佢哋轉過個蓋，影低兩次窗仔入面嘅餅。邊個砌嘅，就請邊個帶隊做婚宴。',
  question:'邊個親手砌咗新人揀中嗰盒曲奇？',
  people:[
   {name:a,role:'創店師傅',lines:['我下個月就退休。嗰朝掛住諗老伴揸船出海返嚟，成手都係粉。'],miss:'掛住隻船又唔代表盒餅係我砌㗎。'},
   {name:b,role:'麵包師傅',lines:['呢張單用嗰款蓋，兩個窗中間隔咗一格餅。'],miss:'睇清楚今日出嗰款蓋未？'},
   {name:c,role:'門市店員',lines:['個客話要砌到一模一樣。佢哋仲話會喺回禮卡印埋師傅個名。'],miss:'我係收銀嗰個。張單有我名又代表啲乜？'}
  ],
  places:[
   {name:'窗邊餅房',scene:'借個空罐試吓點睇兩隻窗。枱上三張相係封盒前影低嘅。',items:['sample','design']},
   {name:'收銀櫃',scene:'手機同平板各開住一張窗仔特寫。單據喺旁邊。',items:['sale','first','second']}
  ],
  items:{
   sample:{title:'盒蓋樣辦',style:'blueprint',kind:'由圓點窗起 · 順時針',
    body:'A 蓋兩窗相連。B 蓋兩窗中間隔一格。\n轉蓋只會換窗口位置，餅扣喺原格唔會郁。'},
   design:{title:'三張封盒相',style:'photo',kind:made+' · 由正上方起順時針',
    body:f.orders.map((v,i)=>f.codes[i]+'　'+v.split('').join(' ')).join('\n'),
    extra:'今朝三盒都影低晒，每盒一隻船。影完即封死透明內蓋，外蓋可以轉，換唔到餅。'},
   sale:{title:'出貨小票',style:'receipt',kind:sold+' · 新人簽收',
    body:'同一張單　三盒全部用 '+f.lid+' 蓋\n'+f.staff.map((v,i)=>f.codes[i]+'　'+v).join('　｜　'),
    extra:'每盒編號對應親手砌餅嘅人。店長逐盒核對，甲乙丙各一盒，全部一齊交畀新人。'},
   first:{title:'第一次影低嘅兩窗',style:'photo',kind:p1+' · 手機原相',
    body:'圓點窗係星，下一隻窗係船。\n只保留兩個窗嘅內容，睇唔到窗距。'},
   second:{title:'轉蓋後兩窗',style:'photo',kind:p2+' · 平板收到嘅原相',
    body:'圓點窗係船，下一隻窗係魚。\n同一盒，淨係轉過外蓋。兩張都按順時針讀。'}
  },
  challenges:[
   {id:'spacing',line:'1:0',pair:['sample','sale'],verify:['sample','sale'],
    guide:'點確認新人攞走邊款蓋，嗰款嘅窗口點排？',gap:'相入面淨係睇到兩塊餅。要有今次交貨嘅型號，同嗰款蓋嘅開窗位置。',
    why:'隔一格嗰款係 B 蓋。你睇吓張單上面，三盒用咩蓋？',
    responses:[[1,'我睇住自己嗰盒試過，隔格先對得上。我真係想接張單，頭先冇講真話。'],
               [2,'咁我幫手數！兩張相夾埋啱啱好四款，一款都冇重複。']]},
   {id:'repeat',line:'spacing:1',pair:['first','second'],verify:['first','second'],
    guide:'佢講緊兩次影到嘅圖案，邊個窗要數兩次？',gap:'盒入面有幾多款，同窗口影過幾多款係兩回事。兩次影到嘅都要睇。',
    why:'第一次冇圓點嗰隻窗，同第二次有圓點嗰隻窗，見到嘅係咪同一樣嘢？',
    responses:[[2,'哎呀，兩次都影到隻船！我以為佢每次都轉兩格。'],[0,'一盒得一隻船。你睇吓佢前後各有乜。']]}
  ],
  required:['spacing','repeat'],need:'先查嗰張單用嘅盒蓋，再核實插話嗰位數得啱唔啱。',
  events:['三盒曲奇影相封好','新人簽收三盒餅','圓點窗影到星','圓點窗影到船'],
  orderHint:'封盒後先出貨，兩張特寫各自係幾點影？注意圓點喺邊隻窗。',
  culprit:0,wrong:['','佢嗰盒有星有船，順時針再下一格係咪客人影到嘅圖案？','隻船後面啱，前面嗰格又啱唔啱？'],
  proof:['design','sale'],proofPrompt:'拼好相連嘅三格，邊兩份紀錄可以由全盒排法追到編號，再追到砌盒嗰個人？',
  gaps:{design:'窗口只露出部分圖案，要睇到三盒各自點排先認到編號。',sale:'知道邊盒仲未到人，邊份紀錄核實過編號同手藝人？'},
  bonds:['師徒十年','一齊顧舖','一齊送餅'],timeline:['今朝動手砌盒','封盒時留喺餅房','九點交貨畀新人'],
  suspectHints:['兩張特寫都由圓點窗開始讀。唔好將一隻窗當成固定一格。','揀出第一張相有可能嘅盒，再揀第二張。邊個編號兩邊都有？'],
  reveal:[
   ['兩個窗口','出貨單寫 A。兩窗相連，由圓點順時針讀。兆棠用隔一格嘅 B 蓋嚟試，啱嘅只係另一款盒蓋。'],
   ['一隻船影咗兩次','第一張係星、船。轉過蓋，第二張係船、魚。每盒得一隻船，所以順時針連住三格一定係星、船、魚。'],
   ['隻船前後','甲同乙都有星接船，但乙隻船後面係心。丙有船接魚，船前面卻係心。兩邊都對到嘅淨係甲。'],
   ['最後一張大單','店長核過甲盒係蘇姨親手砌。蘇姨攞起筆，喺訂單第一行畫咗粒星。「以前佢夜晚返嚟，就靠天上嗰粒星認路。」']
  ],
  epilogue:'新人問蘇姨想點署名。佢講咗兩個名。「加埋嗰個揸船嘅啦。我哋當年擺酒，湊埋兩圍都唔夠。」'
 };
}

// Circled close-ups show the contents only. Their horizontal spacing on this
// contact sheet does not reveal which of the two possible lids was used.
function tidalPlate(id,k,c,kit){
 const {f,ink,gold,blue,red,cream,mint,rect,dot,line,t,each,name,panel,cards,three,face,arrow,scaleAt}=kit;
 const shape=(d,col,edge='none',w=0)=>`<path d="${d}" fill="${col}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const pastry=(x,y,s,z=1)=>scaleAt(x,y,z,{
  星:shape('M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z','#ffcc54','#ffec99',1)+dot(-1,-1,1,'#ba7229'),
  心:shape('M0 -5C-6 -14 -16 -5 -8 3L0 10L8 3C16 -5 6 -14 0 -5Z','#f77b89','#ffc9b5',1)+line('M-6 -4q1 -2 3 -1','#ffd6cd',1.6),
  船:shape('M-10 4H11L6 10H-5Z','#e79d54',cream,1)+shape('M-2 -9L-9 2H-2ZM0 -11L10 2H0Z','#fffbee')+line('M-1 -10V5',cream,1.2),
  魚:shape('M-11 -7L-5 -3Q5 -11 12 0Q5 11 -5 3L-11 7Z','#78d6d1','#c6f8e9',1)+dot(6,-1,1.5,ink)+line('M1 -4Q-2 0 1 4','#25858e',1.4)
 }[s]);
 const wheel=(x,y,order,step=0,turn=0)=>{
  const ring=(i,r)=>[x+r*Math.sin(i*Math.PI/3),y-r*Math.cos(i*Math.PI/3)];
  return dot(x,y,44,'#70939f')+dot(x,y,42,cream)+dot(x,y,40,'#183c4a')+
   each([0,1,2,3,4,5],i=>{
    const [cx,cy]=ring(i,26),arc=`M${x} ${y}L${ring(i-.5,40)}A40 40 0 0 1 ${ring(i+.5,40)}Z`;
    if(!step)return shape(arc,'#2c3a44','#a8987f',1.2)+pastry(cx,cy,order[i]);
    const open=i===turn||i===(turn+step)%6;
    return shape(arc,open?'#293d47':'#82acb8',ink,1)+
     (open?dot(cx,cy,12,cream)+dot(cx,cy,10.5,'#293d47')+(order?pastry(cx,cy,order[i],.83):''):dot(cx,cy,2.5,'#567f8e'));
   })+dot(x,y,4,'#debc82')+(step?dot(...ring(turn,42),6,cream)+dot(...ring(turn,42),4.5,red):'');
 };
 switch(id+'/'+k){
  case 'pool/rule':return rect(5,5,270,128,'#215879',6)+each([0,1],i=>{
   const y=36+i*66;
   return rect(10,y-25,260,50,'#eff8f8')+rect(18,y-17,110,34,'#8bd4dc')+
    rect(14,y-20,7,40,ink,1)+rect(126,y-20,7,40,ink,1)+
    line(i?`M24 ${y-8}h40a8 8 0 0 1 0 16H25l8 -6m-8 6 8 6`:`M25 ${y}H122l-9 -7m9 7-9 7`,ink,2.8)+
    dot(i?23:125,i?y+8:y,4.5,red)+t(165,y+6,'＋1 拍',ink,16)+
    rect(198,y-17,65,34,i?'#8e4541':'#19665e')+t(230,y+6,i?'0 程':'1 程','#fff',18);
  });
  case 'pool/score':return rect(3,4,274,130,'#101f2b')+t(25,24,'線',mint,15)+t(250,24,'總拍',mint,15)+
   each([1,2,3,4],(v,i)=>t(69+i*44,24,v,mint,16))+
   each(f.touches,(s,j)=>{
    const y=45+j*34;
    return t(25,y+6,f.lanes[j],gold,18)+each(s.split(''),(side,i)=>{
     const x=69+i*44;
     return rect(x-20,y-14,40,28,'#244459')+rect(side==='左'?x-20:x+16,y-14,4,28,blue,1)+t(x,y+6,side,'white',17);
    })+t(250,y+6,s.length,gold,21);
   });
  case 'pool/start':return rect(43,24,226,108,'#338eaa')+t(49,18,'左牆',cream,15)+t(250,18,'右牆',cream,15)+
   each([43,262],x=>rect(x,24,7,108,cream,1))+each(f.lanes,(lane,i)=>{
    const y=42+i*36;
    return t(22,y+6,lane,gold,17)+line(`M63 ${y}H252m-3 -8v16`,'#24728a',3)+
     (i?each(Array.from({length:21},(_,j)=>j),j=>rect(51+j*10,y-20,9,4,j%2?'#fd8162':cream,1)):'')+
     scaleAt(77,y,1,line('M-22 -4L-6 -3M-22 4L-6 3','#ffc993',5)+rect(-13,-6,14,12,ink)+
     line('M-2 -5L13 -10L25 -5M-2 5L13 10L25 5','#ffc993',4)+dot(6,0,7,cream)+dot(7,0,5,'#fff'))+arrow(135,y);
   });
  case 'pool/roster':return three((x,i)=>rect(x-41,6,82,126,'#325263')+
   t(x,27,f.lanes[i]+'線',gold,16)+rect(x-32,34,64,64,cream,2)+face(x,36,i,60)+t(x,121,name(i),'white',17));
  case 'bakery/sample':return each(['A','B'],(v,i)=>{
   const x=70+140*i;
   return wheel(x,57,'',i+1)+line(`M${x+15} 10q31 10 35 40l-6 -7m6 7 4 -8`,gold,2.3)+
    t(x,124,v+(i?'　隔一格':'　相連'),cream,16);
  });
  case 'bakery/design':return three((x,i)=>wheel(x,53,f.orders[i])+t(x,122,f.codes[i],gold,19));
  case 'bakery/spin':{
   const {box=0,step=1,turn=0}=kit.frame||{},order=f.orders[box];
   return scaleAt(70,69,1.32,wheel(0,0,order,step,turn))+
    rect(138,6,136,126,'#294959')+t(206,30,f.codes[box]+'盒　'+(step===1?'A':'B')+' 蓋',gold,18)+
    each([order[turn],order[(turn+step)%6]],(v,i)=>{
     const y=61+i*42;
     return rect(144,y-19,124,38,'#203741')+t(174,y+5,i?'下一窗':'圓點窗',cream,15)+
      pastry(218,y,v,1.25)+t(250,y+6,v,'#fff',17);
    });
  }
  case 'bakery/sale':return rect(28,5,224,127,cream,2)+t(77,27,f.times[1],ink,16)+
   t(179,27,f.lid+' 蓋 × 3',red,18)+line('M39 36H241',ink,1.5)+t(78,54,'盒號',ink,14)+t(183,54,'砌盒人',ink,14)+
   each(f.codes,(v,i)=>t(78,76+23*i,v,ink,17)+t(183,76+23*i,f.staff[i],ink,17));
  case 'bakery/first':
  case 'bakery/second':return each(f.samples[k==='first'?0:1].split(''),(v,i)=>{
   const x=70+i*140;
   return rect(x-58,5,116,128,'#294959')+dot(x,55,42,'#98b4bd')+dot(x,55,39,cream)+dot(x,55,36,'#283642')+
    (i?'':dot(x,15,7,cream)+dot(x,15,5,red))+pastry(x,55,v,2.45)+t(x,122,i?'順時針下一窗':'圓點窗',cream,16);
  });
  default:return '';
 }
}
