'use strict';
{
 const f={open:'17:50',stop:'17:58',check:'18:00',meters:['064','065'],holes:[[1,8],[1,2,7,8]],
  folds:{甲:3,乙:5,丙:4},visits:[['17:52',0,'甲'],['17:54',2,'丙'],['17:56',1,'乙']]};
 const names=['齊師傅','阿洛','嘉怡'];
 cases.barber={
  facts:f,title:'留低把櫈',location:'長安理髮',room:'等候區',
  visual:{zone:'kowloon',region:'九龍',district:'土瓜灣',geo:[114.19,22.318],stars:2.5,duration:'12–15',
   props:{before:'開工相',strip:'價目紙',meter:'打孔機',fold:'定位卡',film:'監察屏'},
   castNotes:['齊師傅，銀髮、白鬚、黑煲呔','阿洛，金髮青年、酒紅衫','嘉怡，深啡長髮、耳圈、藍外套'],
   backdrops:['土瓜灣老理髮店，鏡邊木檯擺住相紙同長形價目紙。','包裝房，檯上打孔機、定位卡、保安螢幕。'],
   pair:['細個嚟剪頭髮，要加塊木板先照到鏡。','件展品有開工相。等我對埋台機嘅讀數。'],
   frames:['strip','meter','fold','film'],win:['張紙攤開，嗰一下就走唔甩。係你！','兩個窿，一下手勢。係你打嘅！'],fail:'價目紙撤出街坊展'},
  hook:'長安理髮執笠，紅櫈同價目紙就快入展櫃。師傅話，邊個都唔准改張紙。',
  intro:'三個人輪流入房，試吓張舊價目紙點摺先入到盒。收機之後，阿洛指住紙邊話有人打過窿。師傅戴返副老花鏡，望咗好耐。',
  question:'試摺期間，邊個喺價目紙打咗新窿？',
  people:[
   {name:names[0],role:'店主',lines:['我對過開工張相，張紙啲窿一個都冇多到。'],miss:'你要畀我睇清楚，開工到依家有咩唔同。'},
   {name:names[1],role:'最後一個徒弟',lines:['張紙係師公親手寫㗎，打多一個窿我都肉赤。'],miss:'我緊張啲啫。張紙點變，仲要睇實物㗎。'},
   {name:names[2],role:'師傅個女',lines:['細個阿爸成日抱我上嗰張櫈。我一抬頭，就見到張價目紙。'],miss:'嗰陣我得五歲，仲未識睇價錢呀。'}
  ],
  places:[
   {name:'鏡前',scene:'執好晒啲剪刀，淨低一張相同玻璃罩下面嘅價目紙。',items:['before','strip']},
   {name:'包裝房',scene:'由打孔機睇到檯尾嘅保安屏幕，試摺用嘅卡都喺度。',items:['meter','fold','film']}
  ],
  items:{
   before:{title:'開工即影相',style:'photo',kind:f.open+' · 紙背入框一刻',body:'價目紙由左至右八格，得第 '+f.holes[0].join('、')+' 格各有一個窿。\n旁邊打孔機讀數 '+f.meters[0]+'。'},
   strip:{title:'展開嘅價目紙',style:'photo',kind:f.check+' · 玻璃罩下同一原件，方向跟開工相',body:'得第 '+f.holes[1].join('、')+' 格各有一個窿。全部喺同一高度，對正各格中心。'},
   meter:{title:'收機錶面',style:'log',kind:f.stop+' · 封機紀錄',body:'讀數 '+f.meters[1]+'。每打一吓加一，冇得歸零。\n淨係試摺嗰個人用手壓先會打孔。'},
   fold:{title:'摺紙定位卡',style:'blueprint',kind:'八格等闊 · 每次只摺一摺',body:Object.entries(f.folds).map(([k,n])=>k+' 喺 '+n+' 後').join('　')+'\n單圓頭沿紙邊移，鎖好摺位先打得穿，一下貫穿同一點所有紙層。',extra:'每次由平紙開始，短邊摺向長邊，兩邊一樣長就右摺向左。框鎖住張紙，唔可以抽起再摺。'},
   film:{title:'包裝房全程紀錄',style:'video',kind:f.open+'–'+f.check+' · 只見人同檔燈',body:f.visits.map(([time,i,code])=>time+'　'+names[i]+'　鎖'+code).join('\n')+'\n每人獨處一輪，冇轉檔。全程只有呢部機掂到張紙。',extra:'開工到收機，原紙冇離過定位框。人一出房，機器就自動攤平張紙。收機後有玻璃罩封住。'}
  },
  challenges:[
   {id:'count',line:'0:0',pair:['before','strip'],verify:['before','strip'],
    guide:'邊兩件可以直接數到前後各有幾多個窿？',gap:'機錶唔會數張紙本身有幾多個窿。要對返開工同攤開之後嘅窿位。',
    why:'開工得頭尾有窿，依家兩邊隔籬嗰格都有。',responses:[[0,'唉，我淨係認住最出嗰兩個。'],[1,'多咗兩個窿？咁開工到收機，個錶一定跳咗兩格。']]},
   {id:'stroke',line:'count:1',pair:['before','meter'],verify:['before','meter'],
    guide:'阿洛講緊個錶。開工嘅讀數影咗喺邊？',gap:'摺得埋，只係話有機會一吓打兩個窿。要證明實際打過幾多吓，前後兩次讀數都要有。',
    why:'你睇，開工係 '+f.meters[0]+'，收機係 '+f.meters[1]+'。',responses:[[1,'跳咗一格咋？咁兩個窿打落去嗰陣，咪疊埋咗？'],[2,'每人試一個摺法，張定位卡仲喺機邊。']]}
  ],
  required:['count','stroke'],need:'先數清楚原件有冇多咗窿，再核對打孔次數。',
  events:['入框影開工相','齊師傅試摺','封機記低錶面','查驗攤開嘅原件'],
  orderHint:'留意第一個入房嘅人，同埋封機、查驗兩個時間。',
  culprit:2,wrong:['喺第 3 格後面摺，第 2 格會疊住邊格？','喺第 5 格後面摺，第 7 格會疊住邊格？',''],
  proof:['fold','film'],proofPrompt:'已知一吓打穿兩個新窿，邊兩件可以由摺線查到當時用機嘅人？',
  gaps:{fold:'讀數只會話你知打過幾多吓。要搵出兩個新窿可以疊埋嘅檔位。',film:'知道摺法，仲要有逐輪嘅人同鎖檔紀錄。'},
  bonds:['師徒','幫手執舖','父女'],timeline:f.visits.slice().sort((a,b)=>a[1]-b[1]).map(([at])=>at+' 入房試摺'),
  suspectHints:['最出兩個窿喺邊張相已經見到？','錶面跳一格，可以留低幾個窿？','撳定位卡下面嘅試摺，睇兩個新窿幾時疊埋。'],
  reveal:[
   ['兩對窿','開工已經有 1 同 8。攤返開，新增嘅係 2 同 7。師傅認得最出嗰對，睇漏咗入面嗰對。'],
   ['只壓過一下','064 到 065。假如兩個人各打一下，個錶一定會到 066。新增嗰兩格當時一定疊住。'],
   ['摺一摺','甲將 2 疊住 5，乙將 7 疊住 4。只有丙沿正中對摺，2 先會疊住 7。'],
   ['原來想掛返起','齊師傅鎖甲，阿洛鎖乙，鎖丙嗰陣得嘉怡一個。佢想張紙掛返喺紅櫈上面，展櫃對鈎又窄咗兩格。']
  ],
  epilogue:'「移對鈎咪得囉，傻女。」嘉怡擰過面，阿爸已經喺櫈上面加返塊木板。'
 };
}

function barberPlate(id,k,c,{f,ink,gold,cream,mint,red,rect,dot,line,t,each,face,name,three}){
 if(k==='before'||k==='strip'){
  const opening=k==='before',holes=f.holes[opening?0:1];
  return t(140,23,opening?f.open+'　開工相':f.check+'　查驗原件',gold)
   +rect(8,33,264,67,'#ab5839')+rect(11,36,258,61,cream)
   +each([1,2,3,4,5,6,7,8],n=>{
     const x=28+32*(n-1);
     return (n===8?'':line('M'+(x+16)+' 38v57','#c9a970',1))+(holes.includes(n)?dot(x,52,7,ink):'')+t(x,87,n,red,19);
   })+t(140,124,opening?'機錶　'+f.meters[0]:'長安理髮　·　價目紙背面',cream);
 }
 if(k==='meter')return t(140,23,f.stop+'　收機封錶',mint)+rect(50,34,180,65,'#927854')+
  each([...f.meters[1]],(d,i)=>rect(57+i*56,39,54,55,'#101b22')+t(84+i*56,81,d,cream,39))+t(140,125,'一壓一格　·　不設重置',gold);
 if(k==='fold')return each(Object.entries(f.folds),([code,n],i)=>{
  const y=8+43*i,x=40+28*n;
  return t(20,y+23,code,gold,18)+each([1,2,3,4,5,6,7,8],j=>rect(41+(j-1)*28,y,26,32,cream,2)+t(54+(j-1)*28,y+22,j,ink))+
   line('M'+x+' '+(y-2)+'v36',red,5);
 });
 if(k==='film')return three((x,i)=>{
   const [time,who,code]=f.visits[i];
   return t(x,22,time,mint)+face(x,30,who,53)+t(x,102,name(who),'white')+t(x,126,'鎖'+code,gold);
 });
}
