'use strict';

// The letters identify switches, not the people or the visible symbols.
{
 const f={
  times:['18:55','18:59','19:00','19:01'],
  shapes:['太陽','月牙','星星'],switches:['甲','乙','丙'],
  circuits:[[0,2],[0,1],[1,2]],operators:[1,2,0],
  start:[true,false,true],end:[false,true,true],names:['佩琳','祥叔','駿仔']
 };
 const [lin,dad,jun]=f.names,[test,before,start,after]=f.times;
 const status=states=>f.shapes.map((s,i)=>s+(states[i]?'着':'熄')).join('、');
 const stations=f.switches.map((button,i)=>button+'掣　'+f.names[f.operators[i]]);
 cases.neon={
  facts:f,title:'開多一盞月光',location:'銀河招牌工房',room:'工房閣樓',
  visual:{
   district:'旺角',region:'九龍',zone:'kowloon',geo:[114.168,22.319],stars:2,duration:'10–12',
   props:{before:'開場相',after:'相機屏幕',circuit:'試掣圖',crew:'監控屏'},
   castNotes:['佩琳，三十多歲女攝影師，黑色短髮、紅外套','祥叔，六十多歲男東主，銀髮、眼鏡、藏青上衣','駿仔，二十多歲男學徒，啡短髮、綠工衣'],
   backdrops:['旺角唐樓霓虹工房，窗外黃昏燈火，前景曬相枱左邊即影相，右邊相機屏幕。','試燈間有木架及工具，近景左邊工程試掣圖，右邊閉路電視。'],
   pair:['你細個有冇試過望住啲光管，等佢閃下一轉？','兩張相都對過時。你幫我認清楚邊盞有變。'],
   frames:['before','circuit','after','crew'],win:['換過光嘅，啱啱就係你個掣管嗰兩盞！','對返兩張相，嗰一下係你撳嘅！'],fail:'紀念卡趕唔切開印'
  },
  hook:'一家三口試新招牌，攝影師得一次機會影揭幕相。快門一響，老細就話印唔到紀念卡。',
  intro:'旺角一間影樓慶祝開業五十年。一家三口打鐘後各撳一次掣，照計要變返開場嗰個燈樣。點知揭幕相唔同咗。驗收員查到三人試完，仲多咗一下。',
  question:'三人試完掣，邊個又撳多咗一下？',
  people:[
   {name:lin,role:'影樓攝影師',lines:['張卡要跟開場嗰個燈樣。得揭幕嗰張相先影到啲金紙灑落嚟㗎。'],miss:'要印咩款，同邊個撳過掣，係兩回事喎。'},
   {name:dad,role:'影樓老闆',lines:['未打鐘月牙就着咗啦。我喺張相度見到㗎。'],miss:'你睇返打鐘之前嗰張相先。'},
   {name:jun,role:'招牌學徒',lines:['我媽咪在生嗰陣，畫過好多款招牌。佢成日話，最緊要我哋鍾意。'],miss:'幅畫係阿媽畫嘅。我企邊個位，你查清楚先。'}
  ],
  places:[
   {name:'曬相枱',scene:'開場嗰張晒咗出嚟，揭幕嗰張仲喺部機度。',items:['before','after']},
   {name:'試燈間',scene:'工程師留低一張實測圖。保安翻緊頭先嗰段片。',items:['circuit','crew']}
  ],
  items:{
   before:{title:'開場即影相',style:'photo',kind:before+' · 打鐘前',body:status(f.start)+'。\n打鐘之前冇再變過。'},
   after:{title:'揭幕原相',style:'photo',kind:after+' · 最後一下之後',body:status(f.end)+'。\n金紙落緊嗰陣自動影低。'},
   circuit:{title:'工程試掣圖',style:'blueprint',kind:test+' · 逐個掣試過',body:'每撳一下，兩盞燈一齊反轉，着變熄，熄變着。\n'+f.circuits.map((pair,i)=>f.switches[i]+'：'+pair.map(n=>f.shapes[n]).join('、')).join('　'),
    extra:'呢三個掣係唯一控制。試燈前後都驗過，冇壞燈、跳掣或者自動轉燈。'},
   crew:{title:'試燈位全景',style:'video',kind:before+'–'+after+' · 驗收員核對',body:stations.join('　')+'。\n'+start+' 打鐘。三個掣各撳一次，之後再有一下。',
    extra:'每格得一個人，隔板封到頂，全程冇換位。鏡頭影唔到手，計數器只記到第一輪撳齊晒，同埋之後多咗一下，冇記低邊個掣。'}
  },
  challenges:[{
   id:'crescent',line:'1:0',pair:['before'],verify:['before'],
   guide:'佢記得月牙着嗰陣，打咗鐘未？',
   gap:'知道邊個撳到月牙，都未證明月牙喺打鐘前有冇着。',
   near:{after:'呢張影到月牙，但影嗰陣已經灑緊金紙。佢講緊邊一刻？',crew:'全景影住人。佢話睇到嘅係盞燈。'},
   why:'呢張先係打鐘前影嘅。月牙得條灰邊，發光嗰兩盞係咩？',
   responses:[[1,'太陽同星星。我撈亂咗兩張相，頭先我睇嗰張有金紙嘅。'],[0,'阿爸，第一輪三個掣都撳過。你逐盞燈數吓，每盞變咗幾次？']]
  }],
  required:['crescent'],need:'先查月牙喺開場嗰陣有冇着。',
  events:['影低開場燈樣','三個掣各撳一次','有人再撳一下','金紙灑落，快門響起'],
  orderHint:'先分清楚邊張先有金紙，再用打鐘時間夾返兩次影相。',
  culprit:2,wrong:['佩琳個掣連住邊兩盞燈？兩盞都真係變咗咩？','祥叔撈亂兩張相。佢個掣會唔會令兩張相都着嗰盞熄埋？',''],
  proof:['circuit','crew'],proofPrompt:'認清邊兩盞有變之後，邊兩件可以搵到控制佢哋嘅掣，同埋唯一掂到嗰個掣嘅人？',
  gaps:{circuit:'要知道每個掣實際會改變邊兩盞燈。',crew:'就算認到個掣，仲要知道邊個掂得到。'},
  bonds:['父女','父子','家姐同細佬'],timeline:[start+' 守丙掣',start+' 守甲掣',start+' 守乙掣'],
  suspectHints:['先對兩張相，邊盞喺兩張相都着？','同一盞反轉兩次就變返原樣。試完一輪，再撳邊個掣會整出揭幕嗰個樣？'],
  reveal:[
   ['有金紙嗰張','祥叔記得月牙着，偏偏忘記張相有金紙。未打鐘嗰張，着嘅係太陽同星星。'],
   ['點解會變返原樣','太陽跟甲、乙變，月牙跟乙、丙變，星星跟甲、丙變。三個掣各撳一下，每盞都變兩次，等於冇變。'],
   ['兩張相都有星','揭幕相太陽熄咗，月牙着咗，星星冇變。甲同丙都會郁到星星，得乙掣會淨係反轉太陽同月牙。'],
   ['阿媽畫嗰個夜晚','祥叔守甲，佩琳守丙，得駿仔掂到乙。「我喺櫃底搵返阿媽第一張畫，月牙同粒星。我想阿爸見多次。」']
  ],
  epilogue:'佩琳攤開兩張相。「印對摺卡啦。外面係日頭，打開就見到阿媽畫嗰晚。」祥叔叫駿仔攞埋張畫嚟，一家人補影多張。'
 };
}

// A live call overrides just one output, without pausing the original track.
{
 const f={
  names:['豪哥','阿庭','蓮姐'],booths:['魚','船','花'],occupants:[1,0,2],
  lines:[['61','直播'],['62','聽原聲'],['63','留口訊']],
  calls:[[0,'61','04','07'],[1,'62','04','07'],[2,'63','08','11'],[2,'61','12','15']],
  minute:'20:30',doors:'20:29',exit:'20:31',
  words:['街坊話要多謝','德叔','十年嚟，日日送飯。'],cuts:['00','04','07','12']
 };
 const [host,girl,aunt]=f.names;
 const transcript=onAir=>f.words.map((w,i)=>f.cuts[i]+'–'+f.cuts[i+1]+' 秒　'+(onAir&&i===1?'（無聲）':'「'+w+'」')).join('\n');
 const seating=f.booths.map((b,i)=>b+'亭　'+f.names[f.occupants[i]]).join('　');
 const stamp=f.minute+':00';
 cases.station={
  facts:f,title:'多謝……',location:'海旁街坊台',room:'嘉賓室',
  visual:{
   district:'灣仔',region:'港島',zone:'island',geo:[114.176,22.281],stars:2.5,duration:'12–15',
   props:{air:'直播平板',master:'錄音機',patch:'接線卡',hand:'交換機屏幕',group:'街坊亭相'},
   castNotes:['豪哥，四十多歲男主持，圓眼鏡、耳機','阿庭，二十多歲女義工，長髮、黃色上衣','蓮姐，五十多歲女街坊，短曲髮、紫外套'],
   backdrops:['灣仔社區錄音室，牆上隔音棉，桌邊收音咪，左平板，右錄音機。','導播間隔音玻璃下有混音台，枱面左接線卡、中間交換機屏幕、右邊一張相。'],
   pair:['一齊聽節目，點解有人話有聲，有人又話冇？','電台三部機對過時。今次要對到秒。'],
   frames:['master','air','patch','hand','group'],win:['同一秒兩個來電，入到直播嗰個係你！','嗰三秒，出街條線接住你個亭！'],fail:'電台搵唔到斷聲嘅原因'
  },
  hook:'街坊台播一段多謝說話。聽眾問緊多謝邊個，主持反問：「你哋聽唔到咩？」',
  intro:'灣仔搞送飯計劃十周年直播。三個嘉賓各入一個電話亭，等播完感謝錄音先輪流打入直播。錄音播到一半，收音機靜咗三秒。台長話有人早咗入線，請你對清楚。',
  question:'邊個打入直播，令聽眾聽漏咗個名？',
  people:[
   {name:host,role:'客席主持',lines:['我戴住耳筒聽㗎。出街嗰段同原聲，講嘅字一隻都冇少。'],miss:'有冇少字，兩邊都要聽先知㗎。'},
   {name:girl,role:'送飯義工',lines:['嗰個人送咗十年飯，次次影相佢都揀揸機。你估佢真係咁鍾意影相咩？'],miss:'佢鍾意低調，唔代表我知嗰三秒咩事。'},
   {name:aunt,role:'街坊代表',lines:['平時我煮，班街坊就拎去派。叫我上電台講嘢仲緊張過煮一百個飯盒。'],miss:'派飯嗰啲我就熟，接電話點駁㗎？'}
  ],
  places:[
   {name:'錄音室',scene:'左邊係聽眾收到嘅節目，右邊係部機送出嚟嘅原聲。',items:['air','master']},
   {name:'導播間',scene:'睇完接線卡，對返中間個屏幕。街坊亭相喺右手邊。',items:['patch','hand','group']}
  ],
  items:{
   air:{title:'出街錄音抄本',style:'audio',kind:stamp+' 起 · 收音機實收',body:transcript(true),extra:'所有記錄都跟台鐘。時間由呢分鐘第 00 秒起計，去到第 12 秒為止。'},
   master:{title:'原聲逐字稿',style:'audio',kind:stamp+' 起 · 播放機實際輸出',body:transcript(false),extra:'同一節目，逐秒對過台鐘。播放機由頭到尾冇停過。'},
   patch:{title:'今晚接線卡',style:'blueprint',kind:'工程部實測 · 全晚固定',body:'61 直播　接通即用來電蓋過原聲，收線即還原。\n62 只聽原聲，63 留口訊，兩條都唔出街。',
    extra:'原聲照行，來電嗰邊唔出聲，收音機就會靜晒。全晚只得直播來電可以取代原聲，器材正常。'},
   hand:{title:'交換機接通紀錄',style:'log',kind:f.minute+' · 全分鐘，按秒計',body:f.calls.map(([b,num,x,y])=>x+'–'+y+' 秒　'+f.booths[b]+'亭　'+num).join('\n'),
    extra:'左邊係接通一刻，右邊係收線一刻。全部電話亭用固定座機，只可以喺亭內親手撥號，冇轉駁同預約。'},
   group:{title:'三亭全景相',style:'photo',kind:f.doors+' · 入亭就位',body:seating+'。\n場務全程看守，三人到 '+f.exit+' 先離開。',
    extra:'每亭一人。三個亭有獨立隔板，全程冇換人，冇其他人可以掂到部電話。'}
  },
  challenges:[
   {id:'missing',line:'0:0',pair:['master','air'],verify:['master','air'],
    guide:'同一段時間，播放機同收音機講嘅字係咪一樣？',gap:'有來電唔等於少咗字。要逐秒對返原本播緊乜，同埋聽眾聽到乜。',
    why:'第 04 秒至 07 秒，播放機讀緊「德叔」。收音機收到嗰段，呢兩個字去咗邊？',
    responses:[[0,'我耳筒明明聽到「德叔」㗎！原來我聽嗰邊同出街嗰邊唔同？'],[2,'第 04 秒至 07 秒？我記得嗰三秒，有個電話係駁咗去留言信箱㗎喎。']]},
   {id:'mailbox',line:'missing:1',pair:['patch','hand'],verify:['patch','hand'],
    guide:'嗰三秒接通嘅號碼，各自駁去邊？',gap:'有線號，仲要查每條線嘅用途。淨係知道收音機靜咗，唔代表有人留口訊。',
    why:'嗰三秒得 61 同 62 接通。但係張卡寫住，留言信箱係幾多號呀？',
    responses:[[2,'63……哎呀，原來遲咗幾秒。口訊係我留㗎，我再打入直播嗰陣已經播完。'],[0,'原來個耳筒有聲，都唔代表開住收音機嘅人會聽到。']]}
  ],
  required:['missing','mailbox'],need:'對清楚邊幾秒唔同，再問清楚插話嗰個記唔記得接去邊條線。',
  events:['三人入電話亭就位','播放機開始播感謝錄音','兩個亭同時接通電話','留言信箱接通'],
  orderHint:'先由入亭時間對到錄音開頭，再搵留言信箱嘅線號，睇佢係第幾秒接通。',
  culprit:1,wrong:['豪哥個亭對得上時間，對唔對得上會蓋過出街原聲嗰條線？','','蓮姐的確入過直播。佢接通嗰一秒，仲讀緊個名咩？'],
  proof:['hand','group'],proofPrompt:'核實咗斷聲嘅三秒同直播線號，邊兩件可以由嗰通電話，一路追到親手撥號嘅人？',
  gaps:{hand:'要有每通電話嘅實際起止時間、線號同來自邊個亭。',group:'鎖定電話亭，仲要證明當時邊個人可以用嗰部電話。'},
  bonds:['主持同節目義工','送飯拍檔','電台街坊會拍檔'],
  timeline:f.names.map((n,i)=>f.doors+' 入'+f.booths[f.occupants.indexOf(i)]+'亭'),
  suspectHints:['錄音由第 00 秒起播。得幾多秒係收音機冇聲、播放機有聲？','同一秒有人撥去唔同地方，同一條線又有唔同人用過。兩樣都要啱。'],
  reveal:[
   ['個名有錄低','播放機由第 04 秒到第 07 秒讀出「德叔」。唔係一早刪咗個名。'],
   ['三秒靜晒','收音機先收到「街坊話要多謝」，隔咗三秒，直接跳去「十年嚟，日日送飯」。'],
   ['兩邊耳仔','61 一接通就用來電蓋過原聲，62 只聽原聲，63 只收口訊。豪哥聽到個名，唔代表聽眾聽到。'],
   ['兩次直播來電','04 至 07 秒，船亭用 62，魚亭用 61。花亭 08 秒先接到信箱，12 秒再入直播，個名一早讀完。'],
   ['揸機嗰個','船亭係豪哥，花亭係蓮姐，魚亭得阿庭。「德叔係我爸。佢話唔好開名。我想叫你哋停，駁通又唔敢講嘢。」']
  ],
  epilogue:'豪哥追出去問德叔想點補播。佢已經拎住部相機企喺門口。「讀埋嗰句，改做多謝一班街坊。好喇，望鏡頭！」'
 };
}

// Both projected photos share the same tubes. Matching admission logs and
// diagrams use the source facts, with positions held fixed across exhibits.
function cityPlate(id,k,c,kit){
 const {f,ink,gold,blue,red,cream,mint,rect,dot,line,t,each,name,panel,cards,three,face,arrow,scaleAt}=kit;
 const amber='#ff936c',sky='#8ed6ff',dim='#81929d',slate='#274855';
 const neon=[amber,gold,mint],wire=[gold,sky,mint];
 const tube=(x,y,s,i,on)=>{
  const d=[
   'M-13 0a13 13 0 1 1 26 0a13 13 0 1 1 -26 0 M0 -19v-6M0 19v6M19 0h6M-19 0h-6M13 13l4 4M-13 -13l-4 -4M13 -13l4 -4M-13 13l-4 4',
   'M8 -22A23 23 0 1 0 21 12Q-7 11 8 -22Z',
   'M0 -24L7 -8 24 -7 11 5 15 22 0 13 -15 22 -11 5 -24 -7 -7 -8Z'
  ][i];
  return scaleAt(x,y,s,on?
   '<g opacity=".20">'+line(d,neon[i],12)+'</g>'+line(d,neon[i],5)+line(d,'#fff7d3',1.6):
   line(d,dim,3));
 };
 const booth=(x,i)=>scaleAt(x,25,1,[
  line('M10 0Q0 -13 -10 0Q0 13 10 0L17 -6V6Z',sky,2.5)+dot(-3,-1,1.6,sky),
  line('M-15 3H15L8 10H-8ZM-1 1V-12L10 -3H-1',mint,2.5),
  each([0,1,2,3,4],j=>dot(9*Math.sin(j*1.257),-9*Math.cos(j*1.257),5,amber))+dot(0,0,5,gold)
 ][i]);
 switch(id+'/'+k){
 case 'neon/simulate':
 case 'neon/before':
 case 'neon/after':{
  const after=k==='after',sandbox=k==='simulate',state=sandbox?kit.frame:(after?f.end:f.start);
  return rect(6,6,268,126,slate,8)+rect(11,32,258,70,'#101d2c',6)+
   t(140,25,sandbox?'試燈':f.times[after?3:1],cream,17)+
   three((x,i)=>tube(x,67,.97,i,state[i])+t(x,123,f.shapes[i]+' '+(state[i]?'着':'熄'),state[i]?neon[i]:'#c9d3d6',16))+
   (after?line('M21 15l-3 5M55 21l6 -5M91 41l4 6M180 15l5 6M211 22l-4 -5M256 24l6 1M18 87l2 7M178 85l5 4M264 40l-6 3M99 92l6 -2',gold,3):'');
 }
 case 'neon/circuit':{
  const x=i=>101+66*i;
  return t(34,28,'掣',cream,16)+each(f.shapes,(_,i)=>tube(x(i),21,.54,i,true))+
   each(f.circuits,(pair,i)=>{
    const y=52+i*32;
    return rect(10,y-14,260,29,slate)+rect(13,y-11,42,23,ink)+t(34,y+6,f.switches[i],cream,17)+
     line('M55 '+y+'H'+x(pair[1]),'#8ca9af',2)+
     each(f.shapes,(_,j)=>pair.includes(j)?dot(x(j),y,10,ink)+dot(x(j),y,7,neon[j]):
      dot(x(j),y,10,slate)+line('M'+(x(j)-5)+' '+y+'h10','#8ca9af',2));
   });
 }
 case 'neon/crew':
  return three((x,i)=>rect(x-40,6,80,101,slate)+face(x,9,f.operators[i],45)+t(x,71,f.names[f.operators[i]],cream,15)+
   rect(x-36,77,72,27,'#132630')+dot(x-18,91,9,red)+dot(x-18,89,7,amber)+t(x+12,96,f.switches[i]+'掣',gold,15))+
   t(140,128,'首輪各一下　再多一下',mint,15);
 case 'station/master':
 case 'station/air':{
  const broadcast=k==='air',x=s=>20+20*Number(s);
  const words=['多謝',broadcast?'無聲':f.words[1],'十年嚟'];
  return t(140,20,f.minute+'　'+(broadcast?'出街':'原聲')+'　聲段示意',cream,15)+
   each(f.cuts,(cut,i)=>t(x(cut),44,cut,gold,14)+line('M'+x(cut)+' 49v54',dim,1.4))+
   each(words,(word,i)=>{
    const a=x(f.cuts[i]),b=x(f.cuts[i+1]),silent=broadcast&&i===1,col=i===1?gold:mint;
    const pulses=Array.from({length:(b-a)/5-1},(_,j)=>4+Math.round(18*Math.abs(Math.sin((j+2)*(i+2)*1.8))));
    return rect(a+2,50,b-a-4,52,slate)+
     (silent?line('M'+(a+5)+' 76H'+(b-5),col,2):each(pulses,(h,j)=>rect(a+4+j*5,76-h,2.7,h*2,col,1.3)))+
     t((a+b)/2,124,word,col,16);
   });
 }
 case 'station/patch':{
  const icons=[
   dot(0,-3,3,gold)+line('M-7 13L0 -3 7 13M-6 -10Q-13 -3 -6 4M6 -10Q13 -3 6 4M-10 -14Q-21 -3 -10 8M10 -14Q21 -3 10 8',gold,2.4),
   line('M-13 4V0a13 13 0 0 1 26 0v4',sky,3)+rect(-14,0,7,13,sky)+rect(7,0,7,13,sky),
   line('M-15 -11H15V11H-15ZM-15 -10L0 2 15 -10',mint,2.7)
  ];
  return each(f.lines,([number,label],i)=>{
   const y=25+44*i,col=wire[i];
   return rect(8,y-19,264,38,slate)+rect(13,y-15,52,30,ink)+t(39,y+6,number,col,19)+
    line('M65 '+y+'h30l-6 -6m6 6l-6 6',col,2.6)+scaleAt(127,y,1,icons[i])+t(206,y+6,label,cream,17);
  });
 }
 case 'station/hand':{
  const x=s=>76+(Number(s)-4)*17;
  const ticks=[...new Set(f.calls.flatMap(row=>row.slice(2)))];
  return t(38,22,f.minute,cream,15)+
   each(f.booths,(b,i)=>rect(9,34+i*34,260,29,slate)+t(38,54+i*34,b+'亭',cream,16))+
   each(ticks,s=>t(x(s),s==='08'||s==='12'?29:15,s,cream,13)+line('M'+x(s)+' 34V130',dim,1))+
   each(f.calls,([b,n,start,end])=>{
    const a=x(start),z=x(end),y=48+b*34;
    return rect(a,y-12,z-a,24,wire[f.lines.findIndex(([number])=>n===number)])+t((a+z)/2,y+6,n,ink,17);
   });
 }
 case 'station/group':
  return three((x,i)=>rect(x-40,5,80,128,slate)+rect(x-36,9,72,33,ink)+
   booth(x-19,i)+t(x+15,30,f.booths[i]+'亭',cream,15)+
   face(x,46,f.occupants[i],58)+t(x,125,f.names[f.occupants[i]],cream,16));
 }
 return '';
}
